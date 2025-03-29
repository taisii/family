"use server";

import prisma from "@/lib/prisma";
import { InvoiceWithDetails } from "./types";
import { CleaningRecord } from "@prisma/client";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

// ユーザーデータを取得
export async function getUserData() {
  const session = await auth();

  if (!session || !session.user) {
    throw new Error("認証されていません");
  }

  // Googleプロバイダーの場合、emailをgoogleIdとして使用
  const googleId = session.user.email;

  if (!googleId) {
    throw new Error("ユーザー識別子が見つかりません");
  }

  // ユーザーを検索
  const user = await prisma.user.findUnique({
    where: { googleId },
  });

  if (!user) {
    console.error(`認証済みですが、ユーザーが見つかりません: ${googleId}`);
    throw new Error("ユーザーデータが見つかりません。再ログインしてください。");
  }

  return user;
}

/**
 * 請求書一覧を取得する
 */
export async function getInvoices() {
  try {
    // ユーザーデータを取得
    const user = await getUserData();

    const invoices = await prisma.invoice.findMany({
      where: {
        userId: user.id, // ユーザーIDでフィルタリング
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
          },
        },
      },
      orderBy: {
        issueDate: "desc",
      },
    });

    return invoices as InvoiceWithDetails[];
  } catch (error) {
    console.error("Error fetching invoices:", error);
    throw new Error("請求書データの取得中にエラーが発生しました");
  }
}

/**
 * 指定したIDの請求書を取得する
 */
export async function getInvoiceById(
  id: number
): Promise<InvoiceWithDetails | null> {
  try {
    // ユーザーデータを取得
    const user = await getUserData();

    const invoice = await prisma.invoice.findFirst({
      where: {
        id,
        userId: user.id, // ユーザーIDでフィルタリング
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
          },
        },
      },
    });

    return invoice as InvoiceWithDetails | null;
  } catch (error) {
    console.error(`Error fetching invoice with ID ${id}:`, error);
    throw new Error("請求書データの取得中にエラーが発生しました");
  }
}

// 未請求の清掃記録を取得
export async function getUnbilledCleaningRecords(
  clientId: number,
  billingMonth: string
): Promise<CleaningRecord[]> {
  try {
    // 請求月の開始日と終了日を計算
    const yearStr = billingMonth.substring(0, 4);
    const monthStr = billingMonth.substring(4, 6);
    const year = parseInt(yearStr);
    const month = parseInt(monthStr) - 1; // JavaScriptの月は0-11

    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0);

    // 未請求の清掃記録を取得（請求書アイテムに関連づけられていないもの）
    const records = await prisma.cleaningRecord.findMany({
      where: {
        clientId,
        cleaningDate: {
          gte: startDate,
          lte: endDate,
        },
        isCancelled: false,
        invoiceItems: {
          none: {}, // 請求書アイテムに関連づけられていない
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

// 請求書作成インターフェース
interface CreateInvoiceData {
  clientId: number;
  billingMonth: string;
  issueDate: Date;
  memo: string | null;
  cleaningRecordIds: number[];
  totalAmount: number;
  billingInfoId?: number; // 請求元情報ID（オプション）
  standardItems?: Array<{
    id: number;
    description: string;
    unitPrice: number;
    amount: number;
  }>;
}

// 請求書作成アクション
export async function createInvoice(data: CreateInvoiceData) {
  try {
    // ユーザーデータを取得
    const user = await getUserData();

    // トランザクションで処理（請求書作成と請求書アイテム作成を原子的に行う）
    // タイムアウトを30秒に延長（デフォルトは5秒）
    const result = await prisma.$transaction(
      async (tx) => {
        // 請求書を作成
        const invoice = await tx.invoice.create({
          data: {
            clientId: data.clientId,
            userId: user.id,
            billingMonth: data.billingMonth,
            issueDate: data.issueDate,
            totalAmount: data.totalAmount,
            memo: data.memo,
            billingInfoId: data.billingInfoId, // 請求元情報IDを設定
          },
        });

        // 選択された清掃記録の詳細情報を取得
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

        // 請求書アイテムを作成 (清掃記録分)
        for (const record of cleaningRecords) {
          await tx.invoiceItem.create({
            data: {
              invoiceId: invoice.id,
              cleaningRecordId: record.id,
              itemType: "cleaning",
              description: `${record.apartment.name} 清掃`,
              unitPrice: record.amount,
              amount: 1,
            },
          });
        }

        // 標準項目がある場合は追加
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

        // 作成した請求書の情報を返す（追加のクエリではなく作成済みのデータを使用）
        return invoice;
      },
      {
        timeout: 30000, // 30秒のタイムアウト
      }
    );

    // トランザクション外で関連情報を含めて請求書を取得
    const invoiceWithDetails = await prisma.invoice.findUnique({
      where: { id: result.id },
      include: {
        client: true,
        invoiceItems: {
          include: {
            cleaningRecord: {
              include: {
                apartment: true,
              },
            },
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
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "請求書の作成中にエラーが発生しました",
    };
  }
}

// クライアントデータを取得
export async function getClients() {
  const clients = await prisma.client.findMany({
    orderBy: { name: "asc" },
  });

  return clients;
}

// アパートデータを取得
export async function getApartments() {
  const apartments = await prisma.apartment.findMany({
    orderBy: { name: "asc" },
  });

  return apartments;
}

// クライアントコンポーネントから呼び出せるアクション
export async function fetchInvoicesAction() {
  try {
    const invoices = await getInvoices();
    return { success: true, data: invoices };
  } catch (error) {
    console.error("Error fetching invoices:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "請求書データの取得に失敗しました",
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

export async function fetchClientsAction() {
  try {
    const clients = await getClients();
    return { success: true, data: clients };
  } catch (error) {
    console.error("Error fetching clients:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "クライアントデータの取得に失敗しました",
    };
  }
}

export async function fetchApartmentsAction() {
  try {
    const apartments = await getApartments();
    return { success: true, data: apartments };
  } catch (error) {
    console.error("Error fetching apartments:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "アパートメントデータの取得に失敗しました",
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

// 利用可能な請求元情報一覧を取得
export async function getBillingInfos() {
  try {
    // ユーザーデータを取得
    const user = await getUserData();

    const billingInfos = await prisma.billingInfo.findMany({
      where: {
        userId: user.id, // ユーザーIDでフィルタリング
      },
      orderBy: {
        isDefault: "desc", // デフォルトを先頭に
      },
    });

    return billingInfos;
  } catch (error) {
    console.error("Error fetching billing infos:", error);
    throw new Error("請求元情報の取得中にエラーが発生しました");
  }
}

// 請求元情報一覧取得アクション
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

// StandardItemを取得するための関数
export async function getStandardItems() {
  try {
    // ユーザーデータを取得
    const user = await getUserData();

    const standardItems = await prisma.standardItem.findMany({
      where: {
        userId: user.id, // ユーザーIDでフィルタリング
      },
      orderBy: [
        { isActive: "desc" }, // アクティブなものを先頭に
        { name: "asc" }, // 名前でソート
      ],
    });

    return standardItems;
  } catch (error) {
    console.error("Error fetching standard items:", error);
    throw new Error("標準項目の取得中にエラーが発生しました");
  }
}

// StandardItem一覧取得アクション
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

// 請求書更新インターフェース
interface UpdateInvoiceData {
  id: number;
  billingMonth: string;
  issueDate: Date;
  memo: string | null;
  cleaningRecordIds: number[];
  totalAmount: number;
  billingInfoId?: number; // 請求元情報ID（オプション）
  standardItems?: Array<{
    id: number;
    description: string;
    unitPrice: number;
    amount: number;
  }>;
}

// 請求書更新アクション
export async function updateInvoice(data: UpdateInvoiceData) {
  try {
    // ユーザーデータを取得
    const user = await getUserData();

    // ユーザーが該当する請求書の所有者か確認
    const existingInvoice = await prisma.invoice.findFirst({
      where: {
        id: data.id,
        userId: user.id,
      },
    });

    if (!existingInvoice) {
      throw new Error("更新権限がないか、請求書が見つかりません");
    }

    // トランザクションで処理（請求書更新と請求書アイテム更新を原子的に行う）
    const result = await prisma.$transaction(
      async (tx) => {
        // 請求書を更新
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

        // 既存の請求書アイテムを削除
        await tx.invoiceItem.deleteMany({
          where: {
            invoiceId: invoice.id,
          },
        });

        // 選択された清掃記録の詳細情報を取得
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

        // 請求書アイテムを作成 (清掃記録分)
        for (const record of cleaningRecords) {
          await tx.invoiceItem.create({
            data: {
              invoiceId: invoice.id,
              cleaningRecordId: record.id,
              itemType: "cleaning",
              description: `${record.apartment.name} 清掃`,
              unitPrice: record.amount,
              amount: 1,
            },
          });
        }

        // 標準項目がある場合は追加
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

        // 更新した請求書の情報を返す
        return invoice;
      },
      {
        timeout: 30000, // 30秒のタイムアウト
      }
    );

    // トランザクション外で関連情報を含めて請求書を取得
    const invoiceWithDetails = await prisma.invoice.findUnique({
      where: { id: result.id },
      include: {
        client: true,
        invoiceItems: {
          include: {
            cleaningRecord: {
              include: {
                apartment: true,
              },
            },
          },
        },
      },
    });

    return invoiceWithDetails;
  } catch (error) {
    console.error("Error updating invoice:", error);
    throw new Error("請求書更新中にエラーが発生しました");
  }
}

// 請求書更新用のサーバーアクション
export async function updateInvoiceAction(data: UpdateInvoiceData) {
  try {
    const result = await updateInvoice(data);
    return { success: true, data: result };
  } catch (error) {
    console.error("Error in update invoice action:", error);
    return { success: false, error: (error as Error).message };
  }
}
