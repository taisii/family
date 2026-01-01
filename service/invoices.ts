import type {
  Apartment,
  BillingInfo,
  CleaningRecord,
  Client,
  Invoice,
  InvoiceItem,
  StandardItem,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { serviceError } from "@/service/errors";
import { err, ok, type Result } from "@/service/result";

export type InvoiceItemWithDetails = InvoiceItem & {
  cleaningRecord: (CleaningRecord & { apartment: Apartment | null }) | null;
  standardItem: StandardItem | null;
};

export type InvoiceWithDetails = Invoice & {
  client: Client;
  billingInfo: BillingInfo | null;
  invoiceItems: InvoiceItemWithDetails[];
};

export type CreateInvoiceDto = {
  clientId: number;
  billingMonth: string;
  issueDate: Date;
  memo: string | null;
  cleaningRecordIds: number[];
  totalAmount: number;
  billingInfoId?: number;
  standardItems?: Array<{
    id: number;
    description: string;
    unitPrice: number;
    amount: number;
  }>;
};

export type UpdateInvoiceDto = CreateInvoiceDto & { id: number };

const invoiceInclude = {
  client: true,
  billingInfo: true,
  invoiceItems: {
    include: {
      cleaningRecord: {
        include: {
          apartment: true,
        },
      },
      standardItem: true,
    },
  },
};

export async function getAllByUserId(
  userId: number,
): Promise<Result<InvoiceWithDetails[]>> {
  if (!userId) {
    return err(serviceError.validation("ユーザーIDが必要です。"));
  }

  const invoices = await prisma.invoice.findMany({
    where: { userId },
    include: invoiceInclude,
    orderBy: { issueDate: "desc" },
  });

  return ok(invoices as InvoiceWithDetails[]);
}

export async function getById(
  userId: number,
  id: number,
): Promise<Result<InvoiceWithDetails | null>> {
  if (!userId || !id) {
    return err(serviceError.validation("ユーザーIDと請求書IDが必要です。"));
  }

  const invoice = await prisma.invoice.findFirst({
    where: { id, userId },
    include: invoiceInclude,
  });

  return ok(invoice as InvoiceWithDetails | null);
}

export async function create(
  userId: number,
  data: CreateInvoiceDto,
): Promise<Result<InvoiceWithDetails>> {
  if (!userId) {
    return err(serviceError.validation("ユーザーIDが必要です。"));
  }

  const client = await prisma.client.findFirst({
    where: { id: data.clientId },
  });
  if (!client) {
    return err(serviceError.notFound("クライアントが見つかりません。"));
  }

  if (data.billingInfoId) {
    const billingInfo = await prisma.billingInfo.findFirst({
      where: { id: data.billingInfoId, userId },
    });
    if (!billingInfo) {
      return err(serviceError.notFound("請求元情報が見つかりません。"));
    }
  }

  if (data.standardItems && data.standardItems.length > 0) {
    const standardItemIds = [
      ...new Set(data.standardItems.map((item) => item.id)),
    ];
    const count = await prisma.standardItem.count({
      where: { id: { in: standardItemIds }, userId },
    });
    if (count !== standardItemIds.length) {
      return err(serviceError.validation("標準項目の指定が不正です。"));
    }
  }

  const cleaningRecords = await prisma.cleaningRecord.findMany({
    where: { id: { in: data.cleaningRecordIds }, userId, clientId: data.clientId },
    include: { apartment: true },
  });
  if (cleaningRecords.length !== data.cleaningRecordIds.length) {
    return err(serviceError.validation("清掃記録の指定が不正です。"));
  }

  const alreadyInvoiced = await prisma.invoiceItem.count({
    where: { cleaningRecordId: { in: data.cleaningRecordIds } },
  });
  if (alreadyInvoiced > 0) {
    return err(
      serviceError.businessRule("既に請求済みの清掃記録が含まれています。"),
    );
  }

  const calcTotal =
    cleaningRecords.reduce((sum, record) => sum + record.amount, 0) +
    (data.standardItems ?? []).reduce(
      (sum, item) => sum + item.unitPrice * item.amount,
      0,
    );
  if (calcTotal !== data.totalAmount) {
    return err(
      serviceError.validation("請求合計額が明細と一致しません。"),
    );
  }

  const result = await prisma.$transaction(
    async (tx) => {
      const invoice = await tx.invoice.create({
        data: {
          clientId: data.clientId,
          userId,
          billingMonth: data.billingMonth,
          issueDate: data.issueDate,
          totalAmount: data.totalAmount,
          memo: data.memo,
          billingInfoId: data.billingInfoId,
        },
      });

      for (const record of cleaningRecords) {
        await tx.invoiceItem.create({
          data: {
            invoiceId: invoice.id,
            cleaningRecordId: record.id,
            itemType: "cleaning",
            description: record.apartment?.name ?? "",
            unitPrice: record.amount,
            amount: 1,
          },
        });
      }

      if (data.standardItems && data.standardItems.length > 0) {
        for (const item of data.standardItems) {
          await tx.invoiceItem.create({
            data: {
              invoiceId: invoice.id,
              standardItemId: item.id,
              itemType: "standard",
              description: item.description,
              unitPrice: item.unitPrice,
              amount: item.amount,
            },
          });
        }
      }

      return invoice;
    },
    { timeout: 30000 },
  );

  const invoiceWithDetails = await prisma.invoice.findUnique({
    where: { id: result.id },
    include: invoiceInclude,
  });

  if (!invoiceWithDetails) {
    return err(serviceError.notFound("作成した請求書が見つかりません。"));
  }

  return ok(invoiceWithDetails as InvoiceWithDetails);
}

export async function update(
  userId: number,
  data: UpdateInvoiceDto,
): Promise<Result<InvoiceWithDetails>> {
  if (!userId || !data.id) {
    return err(serviceError.validation("ユーザーIDと請求書IDが必要です。"));
  }

  const existingInvoice = await prisma.invoice.findFirst({
    where: { id: data.id, userId },
  });
  if (!existingInvoice) {
    return err(
      serviceError.notFound("更新権限がないか、請求書が見つかりません。"),
    );
  }
  if (data.clientId !== existingInvoice.clientId) {
    return err(
      serviceError.validation("請求書のクライアントは変更できません。"),
    );
  }

  if (data.billingInfoId) {
    const billingInfo = await prisma.billingInfo.findFirst({
      where: { id: data.billingInfoId, userId },
    });
    if (!billingInfo) {
      return err(serviceError.notFound("請求元情報が見つかりません。"));
    }
  }

  if (data.standardItems && data.standardItems.length > 0) {
    const standardItemIds = [
      ...new Set(data.standardItems.map((item) => item.id)),
    ];
    const count = await prisma.standardItem.count({
      where: { id: { in: standardItemIds }, userId },
    });
    if (count !== standardItemIds.length) {
      return err(serviceError.validation("標準項目の指定が不正です。"));
    }
  }

  const cleaningRecords = await prisma.cleaningRecord.findMany({
    where: {
      id: { in: data.cleaningRecordIds },
      userId,
      clientId: existingInvoice.clientId,
    },
    include: { apartment: true },
  });
  if (cleaningRecords.length !== data.cleaningRecordIds.length) {
    return err(serviceError.validation("清掃記録の指定が不正です。"));
  }

  const alreadyInvoiced = await prisma.invoiceItem.count({
    where: {
      cleaningRecordId: { in: data.cleaningRecordIds },
      invoiceId: { not: data.id },
    },
  });
  if (alreadyInvoiced > 0) {
    return err(
      serviceError.businessRule("既に請求済みの清掃記録が含まれています。"),
    );
  }

  const calcTotal =
    cleaningRecords.reduce((sum, record) => sum + record.amount, 0) +
    (data.standardItems ?? []).reduce(
      (sum, item) => sum + item.unitPrice * item.amount,
      0,
    );
  if (calcTotal !== data.totalAmount) {
    return err(
      serviceError.validation("請求合計額が明細と一致しません。"),
    );
  }

  const result = await prisma.$transaction(
    async (tx) => {
      const invoice = await tx.invoice.update({
        where: { id: data.id },
        data: {
          billingMonth: data.billingMonth,
          issueDate: data.issueDate,
          totalAmount: data.totalAmount,
          memo: data.memo,
          billingInfoId: data.billingInfoId,
        },
      });

      await tx.invoiceItem.deleteMany({ where: { invoiceId: invoice.id } });

      for (const record of cleaningRecords) {
        await tx.invoiceItem.create({
          data: {
            invoiceId: invoice.id,
            cleaningRecordId: record.id,
            itemType: "cleaning",
            description: record.apartment?.name ?? "",
            unitPrice: record.amount,
            amount: 1,
          },
        });
      }

      if (data.standardItems && data.standardItems.length > 0) {
        for (const item of data.standardItems) {
          await tx.invoiceItem.create({
            data: {
              invoiceId: invoice.id,
              standardItemId: item.id,
              itemType: "standard",
              description: item.description,
              unitPrice: item.unitPrice,
              amount: item.amount,
            },
          });
        }
      }

      return invoice;
    },
    { timeout: 30000 },
  );

  const invoiceWithDetails = await prisma.invoice.findUnique({
    where: { id: result.id },
    include: invoiceInclude,
  });

  if (!invoiceWithDetails) {
    return err(serviceError.notFound("更新した請求書が見つかりません。"));
  }

  return ok(invoiceWithDetails as InvoiceWithDetails);
}

export async function remove(
  userId: number,
  id: number,
): Promise<Result<null>> {
  if (!userId || !id) {
    return err(serviceError.validation("ユーザーIDと請求書IDが必要です。"));
  }

  const existingInvoice = await prisma.invoice.findFirst({
    where: { id, userId },
  });
  if (!existingInvoice) {
    return err(serviceError.notFound("削除対象の請求書が見つかりません。"));
  }

  await prisma.$transaction(async (tx) => {
    await tx.invoiceItem.deleteMany({ where: { invoiceId: id } });
    await tx.invoice.delete({ where: { id } });
  });

  return ok(null);
}
