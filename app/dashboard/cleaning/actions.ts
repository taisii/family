"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// 清掃記録を作成
export async function createCleaningRecord(data: {
  date: Date;
  apartmentId: number;
  amount?: number;
  clientId?: number;
}) {
  try {
    const user = await getUserData();

    if (!data.apartmentId) {
      throw new Error("アパートメントは必須です");
    }

    const apartment = await prisma.apartment.findUnique({
      where: { id: data.apartmentId },
      include: { client: true },
    });

    if (!apartment) {
      throw new Error("指定されたアパートメントが見つかりません");
    }

    const clientId = apartment.clientId;
    const amount =
      data.amount !== undefined ? data.amount : apartment.unitPrice;

    await prisma.cleaningRecord.create({
      data: {
        apartmentId: data.apartmentId,
        clientId: clientId,
        userId: user.id,
        cleaningDate: data.date,
        amount: amount,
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
    amount?: number;
    clientId?: number;
  }
) {
  try {
    const user = await getUserData();

    const record = await prisma.cleaningRecord.findUnique({
      where: { id },
    });

    if (!record || record.userId !== user.id) {
      throw new Error("清掃記録が見つからないか、アクセス権限がありません");
    }

    if (!data.apartmentId) {
      throw new Error("アパートメントは必須です");
    }

    const apartment = await prisma.apartment.findUnique({
      where: { id: data.apartmentId },
      include: { client: true },
    });

    if (!apartment) {
      throw new Error("指定されたアパートメントが見つかりません");
    }

    const clientId = apartment.clientId;
    const amount =
      data.amount !== undefined ? data.amount : apartment.unitPrice;

    await prisma.cleaningRecord.update({
      where: { id },
      data: {
        cleaningDate: data.date,
        apartmentId: data.apartmentId,
        clientId: clientId,
        amount: amount,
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

// ユーザーデータを取得する共通関数
async function getUserData() {
  const session = await auth();

  if (!session || !session.user) {
    throw new Error("認証されていません");
  }

  const googleId = session.user.email;

  if (!googleId) {
    throw new Error("ユーザー識別子が見つかりません");
  }

  const user = await prisma.user.findUnique({
    where: { googleId },
  });

  if (!user) {
    console.error(`認証済みですが、ユーザーが見つかりません: ${googleId}`);
    throw new Error("ユーザーデータが見つかりません。再ログインしてください。");
  }

  return user;
}
