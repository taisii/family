import prisma from "@/lib/prisma";
import type { Client } from "@prisma/client";

/**
 * Fetches clients associated with a given user ID.
 * It first finds all distinct client IDs from the user's invoices,
 * then fetches all clients linked to those client IDs.
 *
 * @param userId The ID of the user.
 * @returns A promise that resolves to an array of Client objects.
 * @throws Will throw an error if database operations fail.
 */
export async function getClientsByUserId(userId: number): Promise<Client[]> {
  if (!userId) {
    console.warn("getClientsByUserId called with no userId");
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
      return []; // No invoices means no related clients
    }

    const clientIds = invoices.map((invoice) => invoice.clientId);

    // 2. Fetch clients associated with those client IDs
    const clients = await prisma.client.findMany({
      where: {
        id: {
          in: clientIds,
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    return clients;
  } catch (error) {
    console.error(`Error fetching clients for user ID ${userId}:`, error);
    // Consider re-throwing a custom error or a more generic one
    throw new Error("DATABASE_ERROR_FETCHING_CLIENTS");
  }
}

/**
 * すべてのクライアント情報を取得します。
 * @returns A promise that resolves to an array of Client objects.
 * @throws Will throw an error "データベースからクライアント情報の取得に失敗しました。" if database operations fail.
 */
export async function getAllClients(): Promise<Client[]> {
  try {
    const clients = await prisma.client.findMany({
      orderBy: {
        name: "asc",
      },
    });
    return clients;
  } catch (error) {
    console.error(`Error fetching all clients:`, error);
    throw new Error("データベースからクライアント情報の取得に失敗しました。");
  }
}
