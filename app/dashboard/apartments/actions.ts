"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { withAuthAction } from "@/lib/auth-wrapper";
import { prisma } from "@/lib/prisma";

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

  const result = await withAuthAction(async () => {
    const apartment = await prisma.apartment.create({
      data: {
        name,
        clientId,
        unitPrice,
      },
    });
    revalidatePath("/dashboard/apartments");
    return apartment;
  });

  if (result.success && shouldRedirect) {
    redirect("/dashboard/apartments");
  }

  return result;
}

export async function updateApartment(params: UpdateApartmentParams) {
  const { id, name, clientId, unitPrice, shouldRedirect = false } = params;

  const result = await withAuthAction(async () => {
    const apartment = await prisma.apartment.update({
      where: { id },
      data: {
        name,
        clientId,
        unitPrice,
      },
    });
    revalidatePath("/dashboard/apartments");
    return apartment;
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
  const result = await withAuthAction(async () => {
    await prisma.apartment.delete({
      where: { id },
    });
    revalidatePath("/dashboard/apartments");
    return null;
  });

  if (result.success && shouldRedirect) {
    redirect("/dashboard/apartments");
  }

  return result;
}
