import type { StandardItem } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { serviceError } from "@/service/errors";
import { err, ok, type Result } from "@/service/result";

export type CreateStandardItemDto = {
  name: string;
  description: string;
  defaultPrice: number;
  isActive?: boolean;
};

export type UpdateStandardItemDto = CreateStandardItemDto & { id: number };

export async function getAllByUserId(
  userId: number,
): Promise<Result<StandardItem[]>> {
  if (!userId) {
    return err(serviceError.validation("ユーザーIDが必要です。"));
  }

  const standardItems = await prisma.standardItem.findMany({
    where: { userId },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
  });

  return ok(standardItems);
}

export async function create(
  userId: number,
  data: CreateStandardItemDto,
): Promise<Result<StandardItem>> {
  if (!userId) {
    return err(serviceError.validation("ユーザーIDが必要です。"));
  }

  const standardItem = await prisma.standardItem.create({
    data: {
      name: data.name,
      description: data.description,
      defaultPrice: data.defaultPrice,
      isActive: data.isActive ?? true,
      userId,
    },
  });

  return ok(standardItem);
}

export async function update(
  userId: number,
  data: UpdateStandardItemDto,
): Promise<Result<StandardItem>> {
  if (!userId || !data.id) {
    return err(serviceError.validation("ユーザーIDと標準項目IDが必要です。"));
  }

  const existingStandardItem = await prisma.standardItem.findFirst({
    where: { id: data.id, userId },
  });
  if (!existingStandardItem) {
    return err(
      serviceError.notFound("更新権限がないか、標準項目が見つかりません。"),
    );
  }

  const standardItem = await prisma.standardItem.update({
    where: { id: data.id },
    data: {
      name: data.name,
      description: data.description,
      defaultPrice: data.defaultPrice,
      ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
    },
  });

  return ok(standardItem);
}

export async function remove(
  userId: number,
  id: number,
): Promise<Result<null>> {
  if (!userId || !id) {
    return err(serviceError.validation("ユーザーIDと標準項目IDが必要です。"));
  }

  const existingStandardItem = await prisma.standardItem.findFirst({
    where: { id, userId },
  });
  if (!existingStandardItem) {
    return err(
      serviceError.notFound("削除権限がないか、標準項目が見つかりません。"),
    );
  }

  await prisma.standardItem.delete({ where: { id } });
  return ok(null);
}
