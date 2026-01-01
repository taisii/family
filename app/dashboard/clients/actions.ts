"use server";

import type { Client } from "@prisma/client";
import { withAuthAction } from "@/lib/auth-wrapper";
import * as clientService from "@/service/clients";

/**
 * すべてのクライアントを取得する
 */
export async function getAllClients(): Promise<Client[]> {
  const result = await withAuthAction(() => clientService.getAll());

  if (!result.success) {
    throw new Error(result.error.message);
  }

  return result.data;
}
