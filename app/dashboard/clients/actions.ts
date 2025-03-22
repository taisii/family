"use server";

import prisma from "@/lib/prisma";
import { Client } from "@prisma/client";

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
