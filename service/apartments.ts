import type { Apartment } from "@prisma/client";
import prisma from "@/lib/prisma";

/**
 * Fetches apartments associated with a given user ID.
 * It first finds all distinct client IDs from the user's invoices,
 * then fetches all apartments linked to those client IDs.
 *
 * @param userId The ID of the user.
 * @returns A promise that resolves to an array of Apartment objects.
 * @throws Will throw an error if database operations fail.
 */
export async function getApartmentsByUserId(
  userId: number,
): Promise<Apartment[]> {
  if (!userId) {
    console.warn("getApartmentsByUserId called with no userId");
    return []; // Or throw an error, depending on desired behavior
  }

  try {
    // 1. Fetch distinct client IDs from the user's invoices
    const invoices = await prisma.invoice.findMany({
      where: { userId: userId },
      select: { clientId: true },
      distinct: ["clientId"],
    });

    if (invoices.length === 0) {
      return []; // No invoices means no related clients, so no apartments
    }

    const clientIds = invoices.map((invoice) => invoice.clientId);

    // 2. Fetch apartments associated with those client IDs
    const apartments = await prisma.apartment.findMany({
      where: {
        clientId: {
          in: clientIds,
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    return apartments;
  } catch (error) {
    console.error(`Error fetching apartments for user ID ${userId}:`, error);
    // Consider re-throwing a custom error or a more generic one
    throw new Error("DATABASE_ERROR_FETCHING_APARTMENTS");
  }
}

/**
 * すべてのアパート情報を取得します。関連するクライアント情報も含まれます。
 * @returns A promise that resolves to an array of Apartment objects with their clients.
 * @throws Will throw an error "データベースからアパート情報の取得に失敗しました。" if database operations fail.
 */
export async function getAllApartments(): Promise<Apartment[]> {
  try {
    const apartments = await prisma.apartment.findMany({
      include: {
        client: true, // 関連するクライアント情報も取得
      },
      orderBy: {
        name: "asc", // オーダーを名前に変更
      },
    });
    return apartments;
  } catch (error) {
    console.error(`Error fetching all apartments:`, error);
    throw new Error("データベースからアパート情報の取得に失敗しました。");
  }
}
