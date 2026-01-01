import type { BillingInfo } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { serviceError } from "@/service/errors";
import { err, ok, type Result } from "@/service/result";

export type CreateBillingInfoDto = {
  name: string;
  postalCode: string;
  address: string;
  billerName: string;
  billerAddress: string;
  bankName: string;
  branchName: string;
  accountType: string;
  accountNumber: string;
  accountHolder: string;
  isDefault?: boolean;
};

export type UpdateBillingInfoDto = CreateBillingInfoDto & { id: number };

export async function getAllByUserId(
  userId: number,
): Promise<Result<BillingInfo[]>> {
  if (!userId) {
    return err(serviceError.validation("ユーザーIDが必要です。"));
  }

  const billingInfos = await prisma.billingInfo.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { name: "asc" }],
  });

  return ok(billingInfos);
}

export async function getById(
  userId: number,
  id: number,
): Promise<Result<BillingInfo | null>> {
  if (!userId || !id) {
    return err(serviceError.validation("ユーザーIDと請求元IDが必要です。"));
  }

  const billingInfo = await prisma.billingInfo.findFirst({
    where: { id, userId },
  });

  return ok(billingInfo);
}

export async function create(
  userId: number,
  data: CreateBillingInfoDto,
): Promise<Result<BillingInfo>> {
  if (!userId) {
    return err(serviceError.validation("ユーザーIDが必要です。"));
  }

  const newBillingInfo = await prisma.$transaction(async (tx) => {
    if (data.isDefault) {
      await tx.billingInfo.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.billingInfo.create({
      data: {
        ...data,
        userId,
      },
    });
  });

  return ok(newBillingInfo);
}

export async function update(
  userId: number,
  data: UpdateBillingInfoDto,
): Promise<Result<BillingInfo>> {
  if (!userId || !data.id) {
    return err(serviceError.validation("ユーザーIDと請求元IDが必要です。"));
  }

  const existingBillingInfo = await prisma.billingInfo.findFirst({
    where: { id: data.id, userId },
  });
  if (!existingBillingInfo) {
    return err(
      serviceError.notFound("更新権限がないか、請求情報が見つかりません。"),
    );
  }

  const updatedBillingInfo = await prisma.$transaction(async (tx) => {
    if (data.isDefault) {
      await tx.billingInfo.updateMany({
        where: {
          userId,
          isDefault: true,
          NOT: { id: data.id },
        },
        data: { isDefault: false },
      });
    }

    return tx.billingInfo.update({
      where: { id: data.id },
      data: {
        name: data.name,
        postalCode: data.postalCode,
        address: data.address,
        billerName: data.billerName,
        billerAddress: data.billerAddress,
        bankName: data.bankName,
        branchName: data.branchName,
        accountType: data.accountType,
        accountNumber: data.accountNumber,
        accountHolder: data.accountHolder,
        isDefault: data.isDefault,
      },
    });
  });

  return ok(updatedBillingInfo);
}

export async function remove(
  userId: number,
  id: number,
): Promise<Result<null>> {
  if (!userId || !id) {
    return err(serviceError.validation("ユーザーIDと請求元IDが必要です。"));
  }

  const existingBillingInfo = await prisma.billingInfo.findFirst({
    where: { id, userId },
  });
  if (!existingBillingInfo) {
    return err(
      serviceError.notFound("削除権限がないか、請求情報が見つかりません。"),
    );
  }

  const invoiceCount = await prisma.invoice.count({
    where: { billingInfoId: id },
  });
  if (invoiceCount > 0) {
    return err(
      serviceError.businessRule(
        "この請求情報は請求書で使用されているため削除できません。",
      ),
    );
  }

  await prisma.billingInfo.delete({ where: { id } });
  return ok(null);
}
