"use server";

import prisma from "@/lib/prisma";
import { InvoiceWithDetails } from "./types";
import { CleaningRecord } from "@prisma/client";
import {
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
  DatabaseError,
} from "@/features/user";
import { revalidatePath } from "next/cache";

/**
 * 指定したIDの請求書を取得する
 */
export async function getInvoiceById(
  id: number
): Promise<InvoiceWithDetails | null> {
  try {
    const user = await getCurrentAuthenticatedUser();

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
  } catch (error) {
    console.error(`Error fetching invoice with ID ${id}:`, error);
    if (
      error instanceof SessionNotFoundError ||
      error instanceof UserNotFoundError
    ) {
      throw new Error("ユーザー認証に失敗しました。再度ログインしてください。");
    }
    throw new Error("請求書データの取得中にエラーが発生しました");
  }
}

// 未請求の清掃記録を取得
export async function getUnbilledCleaningRecords(
  clientId: number,
  billingMonth: string
): Promise<CleaningRecord[]> {
  try {
    const yearStr = billingMonth.substring(0, 4);
    const monthStr = billingMonth.substring(4, 6);
    const year = parseInt(yearStr);
    const month = parseInt(monthStr) - 1;

    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0);

    const records = await prisma.cleaningRecord.findMany({
      where: {
        clientId,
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
  } catch (error) {
    console.error("Error fetching unbilled cleaning records:", error);
    throw new Error("未請求の清掃記録の取得中にエラーが発生しました");
  }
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
    id: number; // standardItemId
    description: string;
    unitPrice: number;
    amount: number; // quantity
  }>;
}

export async function createInvoice(data: CreateInvoiceData) {
  try {
    const user = await getCurrentAuthenticatedUser();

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
              unitPrice: record.amount, // Assuming record.amount is the unit price for cleaning
              amount: 1, // Assuming quantity is 1 for cleaning records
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
      }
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
    return { success: true, data: invoiceWithDetails as InvoiceWithDetails };
  } catch (error) {
    console.error("Error creating invoice:", error);
    let errorMessage = "請求書の作成中にエラーが発生しました";
    if (
      error instanceof SessionNotFoundError ||
      error instanceof UserNotFoundError
    ) {
      errorMessage = "ユーザー認証に失敗しました。再度ログインしてください。";
    } else if (error instanceof DatabaseError) {
      errorMessage = `データベースエラー: ${error.message}`;
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }
    return {
      success: false,
      error: errorMessage,
    };
  }
}

export async function fetchInvoiceByIdAction(id: number) {
  try {
    const invoice = await getInvoiceById(id);
    return { success: true, data: invoice };
  } catch (error) {
    console.error(`Error fetching invoice with ID ${id}:`, error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "請求書データの取得に失敗しました",
    };
  }
}

export async function fetchUnbilledCleaningRecordsAction(
  clientId: number,
  billingMonth: string
) {
  try {
    const records = await getUnbilledCleaningRecords(clientId, billingMonth);
    return { success: true, data: records };
  } catch (error) {
    console.error("Error fetching unbilled cleaning records:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "未請求の清掃記録の取得に失敗しました",
    };
  }
}

export async function createInvoiceAction(data: CreateInvoiceData) {
  return await createInvoice(data);
}

export async function getBillingInfos() {
  try {
    const user = await getCurrentAuthenticatedUser();
    const billingInfos = await prisma.billingInfo.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        isDefault: "desc",
      },
    });
    return billingInfos;
  } catch (error) {
    console.error("Error fetching billing infos:", error);
    if (
      error instanceof SessionNotFoundError ||
      error instanceof UserNotFoundError
    ) {
      throw new Error("ユーザー認証に失敗しました。再度ログインしてください。");
    }
    throw new Error("請求元情報の取得中にエラーが発生しました");
  }
}

export async function fetchBillingInfosAction() {
  try {
    const billingInfos = await getBillingInfos();
    return { success: true, data: billingInfos };
  } catch (error) {
    console.error("Error fetching billing infos:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "請求元情報の取得に失敗しました",
    };
  }
}

export async function getStandardItems() {
  try {
    const user = await getCurrentAuthenticatedUser();
    const standardItems = await prisma.standardItem.findMany({
      where: {
        userId: user.id,
      },
      orderBy: [{ isActive: "desc" }, { name: "asc" }],
    });
    return standardItems;
  } catch (error) {
    console.error("Error fetching standard items:", error);
    if (
      error instanceof SessionNotFoundError ||
      error instanceof UserNotFoundError
    ) {
      throw new Error("ユーザー認証に失敗しました。再度ログインしてください。");
    }
    throw new Error("標準項目の取得中にエラーが発生しました");
  }
}

export async function fetchStandardItemsAction() {
  try {
    const standardItems = await getStandardItems();
    return { success: true, data: standardItems };
  } catch (error) {
    console.error("Error fetching standard items:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "標準項目の取得に失敗しました",
    };
  }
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
    id: number; // standardItemId
    description: string;
    unitPrice: number;
    amount: number; // quantity
  }>;
}

export async function updateInvoice(data: UpdateInvoiceData) {
  try {
    const user = await getCurrentAuthenticatedUser();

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
      }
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
  } catch (error) {
    console.error("Error updating invoice:", error);
    if (
      error instanceof SessionNotFoundError ||
      error instanceof UserNotFoundError
    ) {
      throw new Error("ユーザー認証に失敗しました。再度ログインしてください。");
    } else if (error instanceof DatabaseError) {
      throw new Error(`データベースエラー: ${error.message}`);
    }
    throw new Error("請求書更新中にエラーが発生しました");
  }
}

export async function updateInvoiceAction(data: UpdateInvoiceData) {
  try {
    const result = await updateInvoice(data);
    return { success: true, data: result as InvoiceWithDetails | null };
  } catch (error) {
    console.error("Error in update invoice action:", error);
    return { success: false, error: (error as Error).message };
  }
}
