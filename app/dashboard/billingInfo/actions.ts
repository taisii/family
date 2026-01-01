"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withAuthAction } from "@/lib/auth-wrapper";
import * as billingInfoService from "@/service/billingInfo";
import { serviceError } from "@/service/errors";
import { err } from "@/service/result";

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
    return err(
      serviceError.validation(
        validationResult.error.issues.map((e) => e.message).join(", "),
      ),
    );
  }

  return withAuthAction(async (user) => {
    const result = await billingInfoService.create(
      user.id,
      validationResult.data,
    );
    if (result.success) {
      revalidatePath("/dashboard/billingInfo");
    }
    return result;
  });
}

export async function updateBillingInfo(data: UpdateBillingInfoData) {
  const validationResult = BillingInfoSchema.extend({
    id: z.number(),
  }).safeParse(data);
  if (!validationResult.success) {
    return err(
      serviceError.validation(
        validationResult.error.issues.map((e) => e.message).join(", "),
      ),
    );
  }

  return withAuthAction(async (user) => {
    const result = await billingInfoService.update(
      user.id,
      validationResult.data,
    );
    if (result.success) {
      revalidatePath("/dashboard/billingInfo");
    }
    return result;
  });
}

export async function deleteBillingInfo(id: number) {
  return withAuthAction(async (user) => {
    const result = await billingInfoService.remove(user.id, id);
    if (result.success) {
      revalidatePath("/dashboard/billingInfo");
    }
    return result;
  });
}
