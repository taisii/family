import type {
  Apartment,
  CleaningRecord,
  Client,
  InvoiceItem,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { serviceError } from "@/service/errors";
import { err, ok, type Result } from "@/service/result";

export type CleaningRecordWithRelations = CleaningRecord & {
  apartment: Apartment | null;
  client: Client | null;
  invoiceItems?: InvoiceItem[];
};

export type CreateCleaningDto = {
  apartmentId: number;
  clientId: number;
  cleaningDate: Date;
  amount: number;
};

export type UpdateCleaningDto = CreateCleaningDto & { id: number };

export async function getByUserId(
  userId: number,
): Promise<Result<CleaningRecordWithRelations[]>> {
  if (!userId) {
    return err(serviceError.validation("ユーザーIDが必要です。"));
  }

  const cleaningRecords = await prisma.cleaningRecord.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      apartment: true,
      client: true,
      invoiceItems: true,
    },
  });

  return ok(cleaningRecords as CleaningRecordWithRelations[]);
}

export async function create(
  userId: number,
  data: CreateCleaningDto,
): Promise<Result<CleaningRecordWithRelations>> {
  if (!userId) {
    return err(serviceError.validation("ユーザーIDが必要です。"));
  }

  const apartment = await prisma.apartment.findFirst({
    where: { id: data.apartmentId, clientId: data.clientId },
  });
  if (!apartment) {
    return err(serviceError.notFound("物件が見つかりません。"));
  }

  const newRecord = await prisma.cleaningRecord.create({
    data: {
      ...data,
      userId,
    },
    include: {
      apartment: true,
      client: true,
    },
  });

  return ok(newRecord as CleaningRecordWithRelations);
}

export async function update(
  userId: number,
  data: UpdateCleaningDto,
): Promise<Result<CleaningRecordWithRelations>> {
  if (!userId || !data.id) {
    return err(serviceError.validation("ユーザーIDと記録IDが必要です。"));
  }

  const existingRecord = await prisma.cleaningRecord.findFirst({
    where: { id: data.id, userId },
  });
  if (!existingRecord) {
    return err(
      serviceError.notFound("更新権限がないか、記録が見つかりません。"),
    );
  }

  const apartment = await prisma.apartment.findFirst({
    where: { id: data.apartmentId, clientId: data.clientId },
  });
  if (!apartment) {
    return err(serviceError.notFound("物件が見つかりません。"));
  }

  const updatedRecord = await prisma.cleaningRecord.update({
    where: { id: data.id },
    data: {
      apartmentId: data.apartmentId,
      clientId: data.clientId,
      cleaningDate: data.cleaningDate,
      amount: data.amount,
    },
    include: {
      apartment: true,
      client: true,
    },
  });

  return ok(updatedRecord as CleaningRecordWithRelations);
}

export async function remove(
  userId: number,
  id: number,
): Promise<Result<null>> {
  if (!userId || !id) {
    return err(serviceError.validation("ユーザーIDと記録IDが必要です。"));
  }

  const existingRecord = await prisma.cleaningRecord.findFirst({
    where: { id, userId },
  });
  if (!existingRecord) {
    return err(
      serviceError.notFound("削除権限がないか、記録が見つかりません。"),
    );
  }

  const invoiceItem = await prisma.invoiceItem.findFirst({
    where: { cleaningRecordId: id },
  });
  if (invoiceItem) {
    return err(
      serviceError.businessRule(
        "この清掃記録は請求書に含まれているため削除できません。",
      ),
    );
  }

  await prisma.cleaningRecord.delete({ where: { id } });
  return ok(null);
}
