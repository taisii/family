"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
  DatabaseError,
} from "@/features/user";
import type { CleaningRecord } from "@prisma/client";

const CleaningRecordSchema = z.object({
  apartmentId: z.number({ required_error: "物件を選択してください。" }),
  clientId: z.number({ required_error: "クライアントを選択してください。" }),
  cleaningDate: z.date({ required_error: "清掃日を入力してください。" }),
  amount: z
    .number({ required_error: "金額を入力してください。" })
    .min(0, "金額は0以上である必要があります。"), // errorMap を削除
});

export type CreateCleaningData = z.infer<typeof CleaningRecordSchema>;
export type UpdateCleaningData = CreateCleaningData & { id: number };

// Create Cleaning Record
export async function createCleaningRecord(data: CreateCleaningData) {
  try {
    const user = await getCurrentAuthenticatedUser();
    const validatedData = CleaningRecordSchema.parse(data);

    const newRecord = await prisma.cleaningRecord.create({
      data: {
        ...validatedData,
        userId: user.id,
      },
      include: {
        apartment: true,
        client: true,
      },
    });
    revalidatePath("/dashboard/cleaning");
    return { success: true, data: newRecord };
  } catch (error: unknown) {
    console.error("Error creating cleaning record:", error);
    let errorMessage = "清掃記録の作成中にエラーが発生しました。";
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

// Update Cleaning Record
export async function updateCleaningRecord(data: UpdateCleaningData) {
  try {
    const user = await getCurrentAuthenticatedUser();
    const validatedData = CleaningRecordSchema.extend({ id: z.number() }).parse(
      data
    );

    const existingRecord = await prisma.cleaningRecord.findFirst({
      where: { id: validatedData.id, userId: user.id },
    });
    if (!existingRecord) {
      throw new Error("更新権限がないか、記録が見つかりません。");
    }

    const updatedRecord = await prisma.cleaningRecord.update({
      where: { id: validatedData.id },
      data: {
        apartmentId: validatedData.apartmentId,
        clientId: validatedData.clientId,
        cleaningDate: validatedData.cleaningDate,
        amount: validatedData.amount,
      },
      include: {
        apartment: true,
        client: true,
      },
    });
    revalidatePath("/dashboard/cleaning");
    return { success: true, data: updatedRecord };
  } catch (error: unknown) {
    console.error("Error updating cleaning record:", error);
    let errorMessage = "清掃記録の更新中にエラーが発生しました。";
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

// Delete Cleaning Record
export async function deleteCleaningRecord(id: number) {
  try {
    const user = await getCurrentAuthenticatedUser();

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
    return { success: true };
  } catch (error: unknown) {
    console.error("Error deleting cleaning record:", error);
    let errorMessage = "清掃記録の削除中にエラーが発生しました。";
    if (
      error instanceof SessionNotFoundError ||
      error instanceof UserNotFoundError
    ) {
      errorMessage = "ユーザー認証に失敗しました。再度ログインしてください。";
    } else if (error instanceof DatabaseError) {
      errorMessage = `データベースエラー: ${error.message}`;
    } else if (error instanceof Error) {
      errorMessage = error.message; // Use the specific error message
    }
    return { success: false, error: errorMessage };
  }
}

// Fetch all cleaning records for the authenticated user
export async function getCleaningRecordsForUser(): Promise<CleaningRecord[]> {
  try {
    const user = await getCurrentAuthenticatedUser();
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
  } catch (error) {
    console.error("Error fetching cleaning records for user:", error);
    if (
      error instanceof SessionNotFoundError ||
      error instanceof UserNotFoundError
    ) {
      throw new Error("ユーザー認証に失敗しました。再度ログインしてください。");
    }
    throw new Error("清掃記録の取得中にエラーが発生しました。");
  }
}
