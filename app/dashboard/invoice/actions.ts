"use server";

import type { BillingInfo, CleaningRecord, StandardItem } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { type ActionResult, withAuthAction } from "@/lib/auth-wrapper";
import prisma from "@/lib/prisma";
import type { InvoiceWithDetails } from "./types";

export async function getInvoiceById(
  id: number,
): Promise<ActionResult<InvoiceWithDetails | null>> {
  return withAuthAction(async (user) => {
    const invoice = await prisma.invoice.findFirst({
      where: {
        id,
        userId: user.id,
      },
      include: {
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
      },
    });

    return invoice as InvoiceWithDetails | null;
  });
}

export async function getUnbilledCleaningRecords(
  clientId: number,
  billingMonth: string,
): Promise<ActionResult<CleaningRecord[]>> {
  return withAuthAction(async (user) => {
    const yearStr = billingMonth.substring(0, 4);
    const monthStr = billingMonth.substring(4, 6);
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10) - 1;

    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0);

    const records = await prisma.cleaningRecord.findMany({
      where: {
        clientId,
        userId: user.id,
        cleaningDate: {
          gte: startDate,
          lte: endDate,
        },
        isCancelled: false,
        invoiceItems: {
          none: {},
        },
      },
      include: {
        apartment: true,
      },
      orderBy: {
        cleaningDate: "asc",
      },
    });

    return records;
  });
}

interface CreateInvoiceData {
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
}

export async function createInvoice(
  data: CreateInvoiceData,
): Promise<ActionResult<InvoiceWithDetails>> {
  return withAuthAction(async (user) => {
    const result = await prisma.$transaction(
      async (tx) => {
        const invoice = await tx.invoice.create({
          data: {
            clientId: data.clientId,
            userId: user.id,
            billingMonth: data.billingMonth,
            issueDate: data.issueDate,
            totalAmount: data.totalAmount,
            memo: data.memo,
            billingInfoId: data.billingInfoId,
          },
        });

        const cleaningRecords = await tx.cleaningRecord.findMany({
          where: {
            id: {
              in: data.cleaningRecordIds,
            },
          },
          include: {
            apartment: true,
          },
        });

        for (const record of cleaningRecords) {
          await tx.invoiceItem.create({
            data: {
              invoiceId: invoice.id,
              cleaningRecordId: record.id,
              itemType: "cleaning",
              description: record.apartment.name,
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
      {
        timeout: 30000,
      },
    );

    const invoiceWithDetails = await prisma.invoice.findUnique({
      where: { id: result.id },
      include: {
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
      },
    });

    if (!invoiceWithDetails) {
      throw new Error("作成した請求書が見つかりません");
    }

    revalidatePath("/dashboard/invoice");
    return invoiceWithDetails as InvoiceWithDetails;
  });
}

export async function getBillingInfos(): Promise<ActionResult<BillingInfo[]>> {
  return withAuthAction(async (user) => {
    const billingInfos = await prisma.billingInfo.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        isDefault: "desc",
      },
    });
    return billingInfos;
  });
}

export async function getStandardItems(): Promise<
  ActionResult<StandardItem[]>
> {
  return withAuthAction(async (user) => {
    const standardItems = await prisma.standardItem.findMany({
      where: {
        userId: user.id,
      },
      orderBy: [{ isActive: "desc" }, { name: "asc" }],
    });
    return standardItems;
  });
}

interface UpdateInvoiceData {
  id: number;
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
}

export async function updateInvoice(
  data: UpdateInvoiceData,
): Promise<ActionResult<InvoiceWithDetails | null>> {
  return withAuthAction(async (user) => {
    const existingInvoice = await prisma.invoice.findFirst({
      where: {
        id: data.id,
        userId: user.id,
      },
    });

    if (!existingInvoice) {
      throw new Error("更新権限がないか、請求書が見つかりません");
    }

    const result = await prisma.$transaction(
      async (tx) => {
        const invoice = await tx.invoice.update({
          where: {
            id: data.id,
          },
          data: {
            billingMonth: data.billingMonth,
            issueDate: data.issueDate,
            totalAmount: data.totalAmount,
            memo: data.memo,
            billingInfoId: data.billingInfoId,
          },
        });

        await tx.invoiceItem.deleteMany({
          where: {
            invoiceId: invoice.id,
          },
        });

        const cleaningRecords = await tx.cleaningRecord.findMany({
          where: {
            id: {
              in: data.cleaningRecordIds,
            },
          },
          include: {
            apartment: true,
          },
        });

        for (const record of cleaningRecords) {
          await tx.invoiceItem.create({
            data: {
              invoiceId: invoice.id,
              cleaningRecordId: record.id,
              itemType: "cleaning",
              description: record.apartment.name,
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
      {
        timeout: 30000,
      },
    );

    const invoiceWithDetails = await prisma.invoice.findUnique({
      where: { id: result.id },
      include: {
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
      },
    });
    return invoiceWithDetails as InvoiceWithDetails | null;
  });
}
