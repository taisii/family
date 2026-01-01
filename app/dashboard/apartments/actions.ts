"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { withAuthAction } from "@/lib/auth-wrapper";
import * as apartmentService from "@/service/apartments";
import { serviceError } from "@/service/errors";
import { err } from "@/service/result";

type CreateApartmentParams = {
  name: string;
  clientId: number;
  unitPrice: number;
  shouldRedirect?: boolean;
};

type UpdateApartmentParams = {
  id: number;
  name: string;
  clientId: number;
  unitPrice: number;
  shouldRedirect?: boolean;
};

export async function createApartment(params: CreateApartmentParams) {
  const { name, clientId, unitPrice, shouldRedirect = false } = params;

  const result = await withAuthAction(async (user) => {
    if (user.role !== "ADMIN") {
      return err(
        serviceError.notAuthorized(
          "アパートメントの作成は管理者のみ可能です。",
        ),
      );
    }
    const serviceResult = await apartmentService.create({
      name,
      clientId,
      unitPrice,
    });
    if (serviceResult.success) {
      revalidatePath("/dashboard/apartments");
    }
    return serviceResult;
  });

  if (result.success && shouldRedirect) {
    redirect("/dashboard/apartments");
  }

  return result;
}

export async function updateApartment(params: UpdateApartmentParams) {
  const { id, name, clientId, unitPrice, shouldRedirect = false } = params;

  const result = await withAuthAction(async (user) => {
    if (user.role !== "ADMIN") {
      return err(
        serviceError.notAuthorized(
          "アパートメントの更新は管理者のみ可能です。",
        ),
      );
    }
    const serviceResult = await apartmentService.update({
      id,
      name,
      clientId,
      unitPrice,
    });
    if (serviceResult.success) {
      revalidatePath("/dashboard/apartments");
    }
    return serviceResult;
  });

  if (result.success && shouldRedirect) {
    redirect("/dashboard/apartments");
  }

  return result;
}

export async function deleteApartment(
  id: number,
  shouldRedirect: boolean = false,
) {
  const result = await withAuthAction(async (user) => {
    if (user.role !== "ADMIN") {
      return err(
        serviceError.notAuthorized(
          "アパートメントの削除は管理者のみ可能です。",
        ),
      );
    }
    const serviceResult = await apartmentService.remove(id);
    if (serviceResult.success) {
      revalidatePath("/dashboard/apartments");
    }
    return serviceResult;
  });

  if (result.success && shouldRedirect) {
    redirect("/dashboard/apartments");
  }

  return result;
}
