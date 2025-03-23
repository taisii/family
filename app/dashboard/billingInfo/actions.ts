"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getUserData } from "../cleaning/actions";

type CreateBillingInfoParams = {
  name: string;
  postalCode: string;
  address: string;
  billerName: string;
  billerAddress: string;
  bankName: string;
  branchName: string;
  accountType: string;
  accountNumber: string;
  accountHolder: string;
  isDefault: boolean;
  shouldRedirect?: boolean;
};

type UpdateBillingInfoParams = {
  id: number;
  name: string;
  postalCode: string;
  address: string;
  billerName: string;
  billerAddress: string;
  bankName: string;
  branchName: string;
  accountType: string;
  accountNumber: string;
  accountHolder: string;
  isDefault: boolean;
  shouldRedirect?: boolean;
};

export async function createBillingInfo(params: CreateBillingInfoParams) {
  const {
    name,
    postalCode,
    address,
    billerName,
    billerAddress,
    bankName,
    branchName,
    accountType,
    accountNumber,
    accountHolder,
    isDefault,
    shouldRedirect = false,
  } = params;

  try {
    // ユーザーデータを取得
    const user = await getUserData();

    // isDefaultがtrueの場合、既存のデフォルト設定をfalseにする
    if (isDefault) {
      await prisma.billingInfo.updateMany({
        where: {
          userId: user.id,
          isDefault: true,
        },
        data: {
          isDefault: false,
        },
      });
    }

    // 新しい請求情報を作成
    await prisma.billingInfo.create({
      data: {
        userId: user.id,
        name,
        postalCode,
        address,
        billerName,
        billerAddress,
        bankName,
        branchName,
        accountType,
        accountNumber,
        accountHolder,
        isDefault,
      },
    });

    revalidatePath("/dashboard/billingInfo");

    if (shouldRedirect) {
      redirect("/dashboard/billingInfo");
    }

    return { success: true };
  } catch (error) {
    console.error("Error creating billing info:", error);
    throw new Error("請求元情報の作成に失敗しました");
  }
}

export async function updateBillingInfo(params: UpdateBillingInfoParams) {
  const {
    id,
    name,
    postalCode,
    address,
    billerName,
    billerAddress,
    bankName,
    branchName,
    accountType,
    accountNumber,
    accountHolder,
    isDefault,
    shouldRedirect = false,
  } = params;

  try {
    // ユーザーデータを取得
    const user = await getUserData();

    // isDefaultがtrueの場合、他のデフォルト設定をfalseにする
    if (isDefault) {
      await prisma.billingInfo.updateMany({
        where: {
          userId: user.id,
          isDefault: true,
          id: { not: id }, // 更新対象以外
        },
        data: {
          isDefault: false,
        },
      });
    }

    // 請求情報を更新
    await prisma.billingInfo.update({
      where: {
        id,
        userId: user.id, // 自分のデータのみ更新可能
      },
      data: {
        name,
        postalCode,
        address,
        billerName,
        billerAddress,
        bankName,
        branchName,
        accountType,
        accountNumber,
        accountHolder,
        isDefault,
      },
    });

    revalidatePath("/dashboard/billingInfo");

    if (shouldRedirect) {
      redirect("/dashboard/billingInfo");
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating billing info:", error);
    throw new Error("請求元情報の更新に失敗しました");
  }
}

export async function deleteBillingInfo(
  id: number,
  shouldRedirect: boolean = false
) {
  try {
    // ユーザーデータを取得
    const user = await getUserData();

    // ユーザーに紐づく請求情報のみ削除可能
    await prisma.billingInfo.delete({
      where: {
        id,
        userId: user.id,
      },
    });

    revalidatePath("/dashboard/billingInfo");

    if (shouldRedirect) {
      redirect("/dashboard/billingInfo");
    }

    return { success: true };
  } catch (error) {
    console.error("Error deleting billing info:", error);
    throw new Error("請求元情報の削除に失敗しました");
  }
}

export async function getBillingInfos() {
  try {
    // ユーザーデータを取得
    const user = await getUserData();

    const billingInfos = await prisma.billingInfo.findMany({
      where: {
        userId: user.id, // ユーザーIDでフィルタリング
      },
      orderBy: [
        { isDefault: "desc" }, // デフォルトを先頭に
        { createdAt: "desc" }, // 次に作成日の降順
      ],
    });

    return billingInfos;
  } catch (error) {
    console.error("Error fetching billing infos:", error);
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
