"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// 清掃記録を作成
export async function createCleaningRecord(data: {
  date: Date;
  apartmentId: number;
  amount?: number; // オプショナルに変更
  clientId?: number;
}) {
  try {
    // getUserData関数を使ってユーザーを取得（必要なら作成）
    const user = await getUserData();

    // アパートメントIDが指定されていない場合は例外を投げる
    if (!data.apartmentId) {
      throw new Error("アパートメントは必須です");
    }

    // アパートメント情報からクライアントIDを取得
    const apartment = await prisma.apartment.findUnique({
      where: { id: data.apartmentId },
      include: { client: true },
    });

    if (!apartment) {
      throw new Error("指定されたアパートメントが見つかりません");
    }

    // クライアントIDをアパートメントから取得
    const clientId = apartment.clientId;

    // 金額が指定されていない場合はアパートメントのunitPriceを使用
    const amount =
      data.amount !== undefined ? data.amount : apartment.unitPrice;

    await prisma.cleaningRecord.create({
      data: {
        apartmentId: data.apartmentId,
        clientId: clientId,
        userId: user.id,
        cleaningDate: data.date,
        amount: amount, // アパートメントのunitPriceまたは指定された金額
        isCancelled: false,
      },
    });

    revalidatePath("/dashboard/cleaning");
    return { success: true };
  } catch (error) {
    console.error("清掃記録の作成に失敗しました:", error);
    return { success: false, error: "清掃記録の作成に失敗しました" };
  }
}

// 清掃記録を更新
export async function updateCleaningRecord(
  id: number,
  data: {
    date: Date;
    apartmentId: number;
    amount?: number; // オプショナルに変更
    clientId?: number;
  }
) {
  try {
    // getUserData関数を使ってユーザーを取得（必要なら作成）
    const user = await getUserData();

    const record = await prisma.cleaningRecord.findUnique({
      where: { id },
    });

    if (!record || record.userId !== user.id) {
      throw new Error("清掃記録が見つからないか、アクセス権限がありません");
    }

    // アパートメントIDが指定されていない場合は例外を投げる
    if (!data.apartmentId) {
      throw new Error("アパートメントは必須です");
    }

    // アパートメント情報からクライアントIDを取得
    const apartment = await prisma.apartment.findUnique({
      where: { id: data.apartmentId },
      include: { client: true },
    });

    if (!apartment) {
      throw new Error("指定されたアパートメントが見つかりません");
    }

    // クライアントIDをアパートメントから取得
    const clientId = apartment.clientId;

    // 金額が指定されていない場合はアパートメントのunitPriceを使用
    const amount =
      data.amount !== undefined ? data.amount : apartment.unitPrice;

    await prisma.cleaningRecord.update({
      where: { id },
      data: {
        cleaningDate: data.date,
        apartmentId: data.apartmentId,
        clientId: clientId,
        amount: amount, // アパートメントのunitPriceまたは指定された金額
      },
    });

    revalidatePath("/dashboard/cleaning");
    return { success: true };
  } catch (error) {
    console.error("清掃記録の更新に失敗しました:", error);
    return { success: false, error: "清掃記録の更新に失敗しました" };
  }
}

// 清掃記録を削除
export async function deleteCleaningRecord(id: number) {
  try {
    // getUserData関数を使ってユーザーを取得（必要なら作成）
    const user = await getUserData();

    const record = await prisma.cleaningRecord.findUnique({
      where: { id },
    });

    if (!record || record.userId !== user.id) {
      throw new Error("清掃記録が見つからないか、アクセス権限がありません");
    }

    await prisma.cleaningRecord.delete({
      where: { id },
    });

    revalidatePath("/dashboard/cleaning");
    return { success: true };
  } catch (error) {
    console.error("清掃記録の削除に失敗しました:", error);
    return { success: false, error: "清掃記録の削除に失敗しました" };
  }
}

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

  // ユーザーを検索 - NextAuthのsignInコールバックで既に作成されているはず
  const user = await prisma.user.findUnique({
    where: { googleId },
  });

  if (!user) {
    console.error(`認証済みですが、ユーザーが見つかりません: ${googleId}`);
    throw new Error("ユーザーデータが見つかりません。再ログインしてください。");
  }

  return user;
}

export async function getCleaningRecords(userId: number) {
  const cleaningRecords = await prisma.cleaningRecord.findMany({
    where: { userId },
    orderBy: { cleaningDate: "desc" },
    include: {
      apartment: true,
      client: true,
    },
  });

  return cleaningRecords;
}

export async function getApartments() {
  const apartments = await prisma.apartment.findMany({
    orderBy: { name: "asc" },
  });

  return apartments;
}

export async function getClients() {
  const clients = await prisma.client.findMany({
    orderBy: { name: "asc" },
  });

  return clients;
}

export async function getAllCleaningData() {
  const user = await getUserData();

  const [cleaningRecords, apartments, clients] = await Promise.all([
    getCleaningRecords(user.id),
    getApartments(),
    getClients(),
  ]);

  return {
    cleaningRecords,
    apartments,
    clients,
  };
}

// クライアントコンポーネントから呼び出せるアクション
export async function fetchCleaningRecordsAction() {
  try {
    const user = await getUserData();
    const cleaningRecords = await getCleaningRecords(user.id);
    return { success: true, data: cleaningRecords };
  } catch (error) {
    console.error("Error fetching cleaning records:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "清掃記録の取得に失敗しました",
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
          : "アパートデータの取得に失敗しました",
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
