"use server";

import type { Client } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * すべてのクライアントを取得する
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
    console.error("Error fetching clients:", error);
    throw new Error("クライアントデータの取得中にエラーが発生しました");
  }
}
