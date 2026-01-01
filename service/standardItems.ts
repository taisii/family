import type { StandardItem } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { serviceError } from "@/service/errors";
import { err, ok, type Result } from "@/service/result";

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
