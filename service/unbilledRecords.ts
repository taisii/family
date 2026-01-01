import type { Apartment, CleaningRecord } from "@prisma/client";
import dayjs from "dayjs";
import { prisma } from "@/lib/prisma";
import { serviceError } from "@/service/errors";
import { err, ok, type Result } from "@/service/result";

export type CleaningRecordWithApartment = CleaningRecord & {
  apartment: Apartment | null;
};

export async function getUnbilledRecords(
  userId: number,
  clientId: number,
  billingMonth: string,
): Promise<Result<CleaningRecordWithApartment[]>> {
  if (!userId) {
    return err(serviceError.validation("ユーザーIDが必要です。"));
  }

  if (!clientId || !/^\d{6}$/.test(billingMonth)) {
    return err(
      serviceError.validation("クライアントIDまたは請求月の形式が不正です。"),
    );
  }

  const client = await prisma.client.findFirst({
    where: { id: clientId },
  });
  if (!client) {
    return err(serviceError.notFound("クライアントが見つかりません。"));
  }

  const year = Number(billingMonth.slice(0, 4));
  const month = Number(billingMonth.slice(4, 6));
  if (!Number.isInteger(year) || month < 1 || month > 12) {
    return err(serviceError.validation("請求月の形式が不正です。"));
  }

  const targetDate = dayjs(new Date(year, month - 1, 15));
  const startDate = targetDate.startOf("month").toDate();
  const endDate = targetDate.endOf("month").toDate();

  const records = await prisma.cleaningRecord.findMany({
    where: {
      clientId,
      userId,
      cleaningDate: {
        gte: startDate,
        lte: endDate,
      },
      isCancelled: false,
      invoiceItems: {
        none: {},
      },
    },
    include: {
      apartment: true,
    },
    orderBy: {
      cleaningDate: "asc",
    },
  });

  return ok(records as CleaningRecordWithApartment[]);
}
