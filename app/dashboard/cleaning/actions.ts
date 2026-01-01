"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withAuthAction } from "@/lib/auth-wrapper";
import { serviceError } from "@/service/errors";
import { err } from "@/service/result";
import * as cleaningService from "@/service/cleaning";

const CleaningRecordSchema = z.object({
  apartmentId: z.number({ error: "物件を選択してください。" }),
  clientId: z.number({ error: "クライアントを選択してください。" }),
  cleaningDate: z.date({ error: "清掃日を入力してください。" }),
  amount: z
    .number({ error: "金額を入力してください。" })
    .min(0, "金額は0以上である必要があります。"),
});

export type CreateCleaningData = z.infer<typeof CleaningRecordSchema>;
export type UpdateCleaningData = CreateCleaningData & { id: number };

export async function createCleaningRecord(data: CreateCleaningData) {
  const validationResult = CleaningRecordSchema.safeParse(data);
  if (!validationResult.success) {
    return err(
      serviceError.validation(
        validationResult.error.issues.map((e) => e.message).join(", "),
      ),
    );
  }

  return withAuthAction(async (user) => {
    const result = await cleaningService.create(user.id, validationResult.data);
    if (result.success) {
      revalidatePath("/dashboard/cleaning");
    }
    return result;
  });
}

export async function updateCleaningRecord(data: UpdateCleaningData) {
  const validationResult = CleaningRecordSchema.extend({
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
    const result = await cleaningService.update(user.id, validationResult.data);
    if (result.success) {
      revalidatePath("/dashboard/cleaning");
    }
    return result;
  });
}

export async function deleteCleaningRecord(id: number) {
  return withAuthAction(async (user) => {
    const result = await cleaningService.remove(user.id, id);
    if (result.success) {
      revalidatePath("/dashboard/cleaning");
    }
    return result;
  });
}
