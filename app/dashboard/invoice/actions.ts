"use server";

import { revalidatePath } from "next/cache";
import { type ActionResult, withAuthAction } from "@/lib/auth-wrapper";
import { prisma } from "@/lib/prisma";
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
