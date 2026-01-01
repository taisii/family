import type { Client } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ok, type Result } from "@/service/result";

export async function getAll(): Promise<Result<Client[]>> {
  const clients = await prisma.client.findMany({
    orderBy: { name: "asc" },
  });

  return ok(clients);
}
