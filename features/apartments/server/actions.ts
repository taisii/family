"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { getAllApartments } from "../data/apartments-service";
import { getAllClients } from "@/features/clients";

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

  try {
    await prisma.apartment.create({
      data: {
        name,
        clientId,
        unitPrice,
      },
    });

    revalidatePath("/dashboard/apartments");

    if (shouldRedirect) {
      redirect("/dashboard/apartments");
    }

    return { success: true };
  } catch (error) {
    console.error("Error creating apartment:", error);
    throw new Error("アパートの作成に失敗しました");
  }
}

export async function updateApartment(params: UpdateApartmentParams) {
  const { id, name, clientId, unitPrice, shouldRedirect = false } = params;

  try {
    await prisma.apartment.update({
      where: { id },
      data: {
        name,
        clientId,
        unitPrice,
      },
    });

    revalidatePath("/dashboard/apartments");

    if (shouldRedirect) {
      redirect("/dashboard/apartments");
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating apartment:", error);
    throw new Error("アパートの更新に失敗しました");
  }
}

export async function deleteApartment(
  id: number,
  shouldRedirect: boolean = false
) {
  try {
    await prisma.apartment.delete({
      where: { id },
    });

    revalidatePath("/dashboard/apartments");

    if (shouldRedirect) {
      redirect("/dashboard/apartments");
    }

    return { success: true };
  } catch (error) {
    console.error("Error deleting apartment:", error);
    throw new Error("アパートの削除に失敗しました");
  }
}

export async function fetchApartmentsAction() {
  try {
    const apartments = await getAllApartments();
    return { success: true, data: apartments };
  } catch (error) {
    console.error("Error fetching apartments:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "アパートデータの取得に失敗しました",
    };
  }
}

export async function fetchClientsAction() {
  try {
    const clients = await getAllClients();
    return { success: true, data: clients };
  } catch (error) {
    console.error("Error fetching clients:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "クライアントデータの取得に失敗しました",
    };
  }
}
