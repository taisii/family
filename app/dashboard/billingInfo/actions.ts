"use server";
import type { BillingInfo } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { type ActionResult, withAuthAction } from "@/lib/auth-wrapper";
import { prisma } from "@/lib/prisma";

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

export async function createBillingInfo(data: CreateBillingInfoData) {
  const validationResult = BillingInfoSchema.safeParse(data);
  if (!validationResult.success) {
    return {
      success: false,
      error: validationResult.error.issues.map((e) => e.message).join(", "),
    };
  }

  return withAuthAction(async (user) => {
    if (validationResult.data.isDefault) {
      await prisma.billingInfo.updateMany({
        where: { userId: user.id, isDefault: true },
        data: { isDefault: false },
      });
    }

    const newBillingInfo = await prisma.billingInfo.create({
      data: {
        ...validationResult.data,
        userId: user.id,
      },
    });
    revalidatePath("/dashboard/billingInfo");
    return newBillingInfo;
  });
}

export async function updateBillingInfo(data: UpdateBillingInfoData) {
  const validationResult = BillingInfoSchema.extend({
    id: z.number(),
  }).safeParse(data);
  if (!validationResult.success) {
    return {
      success: false,
      error: validationResult.error.issues.map((e) => e.message).join(", "),
    };
  }

  return withAuthAction(async (user) => {
    const existingBillingInfo = await prisma.billingInfo.findFirst({
      where: { id: validationResult.data.id, userId: user.id },
    });
    if (!existingBillingInfo) {
      throw new Error("更新権限がないか、請求情報が見つかりません。");
    }

    if (validationResult.data.isDefault) {
      await prisma.billingInfo.updateMany({
        where: {
          userId: user.id,
          isDefault: true,
          NOT: { id: validationResult.data.id },
        },
        data: { isDefault: false },
      });
    }

    const updatedBillingInfo = await prisma.billingInfo.update({
      where: { id: validationResult.data.id },
      data: {
        name: validationResult.data.name,
        postalCode: validationResult.data.postalCode,
        address: validationResult.data.address,
        billerName: validationResult.data.billerName,
        billerAddress: validationResult.data.billerAddress,
        bankName: validationResult.data.bankName,
        branchName: validationResult.data.branchName,
        accountType: validationResult.data.accountType,
        accountNumber: validationResult.data.accountNumber,
        accountHolder: validationResult.data.accountHolder,
        isDefault: validationResult.data.isDefault,
      },
    });
    revalidatePath("/dashboard/billingInfo");
    return updatedBillingInfo;
  });
}

export async function deleteBillingInfo(id: number) {
  return withAuthAction(async (user) => {
    const existingBillingInfo = await prisma.billingInfo.findFirst({
      where: { id: id, userId: user.id },
    });
    if (!existingBillingInfo) {
      throw new Error("削除権限がないか、請求情報が見つかりません。");
    }

    const invoiceCount = await prisma.invoice.count({
      where: { billingInfoId: id },
    });

    if (invoiceCount > 0) {
      throw new Error(
        "この請求情報は請求書で使用されているため削除できません。",
      );
    }

    await prisma.billingInfo.delete({
      where: { id },
    });
    revalidatePath("/dashboard/billingInfo");
    return null;
  });
}

export async function getBillingInfosForUser(): Promise<
  ActionResult<BillingInfo[]>
> {
  return withAuthAction(async (user) => {
    const billingInfos = await prisma.billingInfo.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { name: "asc" }],
    });
    return billingInfos;
  });
}
