"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
  DatabaseError,
} from "@/features/user"; // Updated import
import type { BillingInfo } from "@prisma/client";

const BillingInfoSchema = z.object({
  name: z.string().min(1, "請求先名を入力してください。"),
  postalCode: z.string().min(1, "郵便番号を入力してください。"),
  address: z.string().min(1, "住所を入力してください。"),
  billerName: z.string().min(1, "請求元名を入力してください。"),
  billerAddress: z.string().min(1, "請求元住所を入力してください。"),
  bankName: z.string().min(1, "銀行名を入力してください。"),
  branchName: z.string().min(1, "支店名を入力してください。"),
  accountType: z.string().min(1, "口座種別を入力してください。"),
  accountNumber: z.string().min(1, "口座番号を入力してください。"),
  accountHolder: z.string().min(1, "口座名義を入力してください。"),
  isDefault: z.boolean().optional(),
});

export type CreateBillingInfoData = z.infer<typeof BillingInfoSchema>;
export type UpdateBillingInfoData = CreateBillingInfoData & { id: number };

// Create BillingInfo
export async function createBillingInfo(data: CreateBillingInfoData) {
  try {
    const user = await getCurrentAuthenticatedUser();
    const validatedData = BillingInfoSchema.parse(data);

    if (validatedData.isDefault) {
      await prisma.billingInfo.updateMany({
        where: { userId: user.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    const newBillingInfo = await prisma.billingInfo.create({
      data: {
        ...validatedData,
        userId: user.id,
      },
    });
    revalidatePath("/dashboard/billingInfo");
    return { success: true, data: newBillingInfo };
  } catch (error: unknown) {
    console.error("Error creating billing info:", error);
    let errorMessage = "請求情報の作成中にエラーが発生しました。";
    if (error instanceof z.ZodError) {
      errorMessage = error.errors.map((e) => e.message).join(", ");
    } else if (
      error instanceof SessionNotFoundError ||
      error instanceof UserNotFoundError
    ) {
      errorMessage = "ユーザー認証に失敗しました。再度ログインしてください。";
    } else if (error instanceof DatabaseError) {
      errorMessage = `データベースエラー: ${error.message}`;
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }
    return { success: false, error: errorMessage };
  }
}

// Update BillingInfo
export async function updateBillingInfo(data: UpdateBillingInfoData) {
  try {
    const user = await getCurrentAuthenticatedUser();
    const validatedData = BillingInfoSchema.extend({ id: z.number() }).parse(
      data
    );

    const existingBillingInfo = await prisma.billingInfo.findFirst({
      where: { id: validatedData.id, userId: user.id },
    });
    if (!existingBillingInfo) {
      throw new Error("更新権限がないか、請求情報が見つかりません。");
    }

    if (validatedData.isDefault) {
      await prisma.billingInfo.updateMany({
        where: {
          userId: user.id,
          isDefault: true,
          NOT: { id: validatedData.id },
        },
        data: { isDefault: false },
      });
    }

    const updatedBillingInfo = await prisma.billingInfo.update({
      where: { id: validatedData.id },
      data: {
        name: validatedData.name,
        postalCode: validatedData.postalCode,
        address: validatedData.address,
        billerName: validatedData.billerName,
        billerAddress: validatedData.billerAddress,
        bankName: validatedData.bankName,
        branchName: validatedData.branchName,
        accountType: validatedData.accountType,
        accountNumber: validatedData.accountNumber,
        accountHolder: validatedData.accountHolder,
        isDefault: validatedData.isDefault,
      },
    });
    revalidatePath("/dashboard/billingInfo");
    return { success: true, data: updatedBillingInfo };
  } catch (error: unknown) {
    console.error("Error updating billing info:", error);
    let errorMessage = "請求情報の更新中にエラーが発生しました。";
    if (error instanceof z.ZodError) {
      errorMessage = error.errors.map((e) => e.message).join(", ");
    } else if (
      error instanceof SessionNotFoundError ||
      error instanceof UserNotFoundError
    ) {
      errorMessage = "ユーザー認証に失敗しました。再度ログインしてください。";
    } else if (error instanceof DatabaseError) {
      errorMessage = `データベースエラー: ${error.message}`;
    } else if (error instanceof Error) {
      errorMessage = error.message;
    }
    return { success: false, error: errorMessage };
  }
}

// Delete BillingInfo
export async function deleteBillingInfo(id: number) {
  try {
    const user = await getCurrentAuthenticatedUser();

    const existingBillingInfo = await prisma.billingInfo.findFirst({
      where: { id: id, userId: user.id },
    });
    if (!existingBillingInfo) {
      throw new Error("削除権限がないか、請求情報が見つかりません。");
    }

    // Check if this billing info is used in any invoices
    const invoiceCount = await prisma.invoice.count({
      where: { billingInfoId: id },
    });

    if (invoiceCount > 0) {
      throw new Error(
        "この請求情報は請求書で使用されているため削除できません。"
      );
    }

    await prisma.billingInfo.delete({
      where: { id },
    });
    revalidatePath("/dashboard/billingInfo");
    return { success: true };
  } catch (error: unknown) {
    console.error("Error deleting billing info:", error);
    let errorMessage = "請求情報の削除中にエラーが発生しました。";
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
    return { success: false, error: errorMessage };
  }
}

// Fetch all billing infos for the authenticated user
export async function getBillingInfosForUser(): Promise<BillingInfo[]> {
  try {
    const user = await getCurrentAuthenticatedUser();
    const billingInfos = await prisma.billingInfo.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { name: "asc" }],
    });
    return billingInfos;
  } catch (error) {
    console.error("Error fetching billing infos for user:", error);
    if (
      error instanceof SessionNotFoundError ||
      error instanceof UserNotFoundError
    ) {
      throw new Error("ユーザー認証に失敗しました。再度ログインしてください。");
    }
    throw new Error("請求情報の取得中にエラーが発生しました。");
  }
}

// クライアントから呼び出されることを想定したアクション
export async function fetchBillingInfosAction() {
  try {
    const billingInfos = await getBillingInfosForUser();
    return { success: true, data: billingInfos };
  } catch (error) {
    console.error("Error in fetchBillingInfosAction:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "請求元情報の取得に失敗しました",
    };
  }
}
