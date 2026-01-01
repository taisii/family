import type { Client } from "@prisma/client";
import { prisma } from "@/lib/prisma";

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
