"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withAuthAction, type ActionResult } from "@/lib/auth-wrapper";
import type { CleaningRecord } from "@prisma/client";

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
    return {
      success: false,
      error: validationResult.error.issues.map((e) => e.message).join(", "),
    };
  }

  return withAuthAction(async (user) => {
    const newRecord = await prisma.cleaningRecord.create({
      data: {
        ...validationResult.data,
        userId: user.id,
      },
      include: {
        apartment: true,
        client: true,
      },
    });
    revalidatePath("/dashboard/cleaning");
    return newRecord;
  });
}

export async function updateCleaningRecord(data: UpdateCleaningData) {
  const validationResult = CleaningRecordSchema.extend({
    id: z.number(),
  }).safeParse(data);
  if (!validationResult.success) {
    return {
      success: false,
      error: validationResult.error.issues.map((e) => e.message).join(", "),
    };
  }

  return withAuthAction(async (user) => {
    const existingRecord = await prisma.cleaningRecord.findFirst({
      where: { id: validationResult.data.id, userId: user.id },
    });
    if (!existingRecord) {
      throw new Error("更新権限がないか、記録が見つかりません。");
    }

    const updatedRecord = await prisma.cleaningRecord.update({
      where: { id: validationResult.data.id },
      data: {
        apartmentId: validationResult.data.apartmentId,
        clientId: validationResult.data.clientId,
        cleaningDate: validationResult.data.cleaningDate,
        amount: validationResult.data.amount,
      },
      include: {
        apartment: true,
        client: true,
      },
    });
    revalidatePath("/dashboard/cleaning");
    return updatedRecord;
  });
}

export async function deleteCleaningRecord(id: number) {
  return withAuthAction(async (user) => {
    const existingRecord = await prisma.cleaningRecord.findFirst({
      where: { id: id, userId: user.id },
    });
    if (!existingRecord) {
      throw new Error("削除権限がないか、記録が見つかりません。");
    }

    const invoiceItem = await prisma.invoiceItem.findFirst({
      where: { cleaningRecordId: id },
    });
    if (invoiceItem) {
      throw new Error("この清掃記録は請求書に含まれているため削除できません。");
    }

    await prisma.cleaningRecord.delete({
      where: { id },
    });
    revalidatePath("/dashboard/cleaning");
    return null;
  });
}

export async function getCleaningRecordsForUser(): Promise<
  ActionResult<CleaningRecord[]>
> {
  return withAuthAction(async (user) => {
    const records = await prisma.cleaningRecord.findMany({
      where: { userId: user.id },
      include: {
        apartment: true,
        client: true,
      },
      orderBy: {
        cleaningDate: "desc",
      },
    });
    return records;
  });
}
