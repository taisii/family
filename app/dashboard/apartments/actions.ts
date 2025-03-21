"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

type CreateApartmentParams = {
  name: string;
  clientId: number;
};

type UpdateApartmentParams = {
  id: number;
  name: string;
  clientId: number;
};

export async function createApartment(params: CreateApartmentParams) {
  try {
    const { name, clientId } = params;

    await prisma.apartment.create({
      data: {
        name,
        clientId,
      },
    });

    revalidatePath("/dashboard/apartments");
  } catch (error) {
    console.error("Error creating apartment:", error);
    throw new Error("アパートの作成に失敗しました");
  }
}

export async function updateApartment(params: UpdateApartmentParams) {
  try {
    const { id, name, clientId } = params;

    await prisma.apartment.update({
      where: { id },
      data: {
        name,
        clientId,
      },
    });

    revalidatePath("/dashboard/apartments");
  } catch (error) {
    console.error("Error updating apartment:", error);
    throw new Error("アパートの更新に失敗しました");
  }
}

export async function deleteApartment(id: number) {
  try {
    await prisma.apartment.delete({
      where: { id },
    });

    revalidatePath("/dashboard/apartments");
  } catch (error) {
    console.error("Error deleting apartment:", error);
    throw new Error("アパートの削除に失敗しました");
  }
}
