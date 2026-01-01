import type { Client } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { serviceError } from "@/service/errors";
import { err, ok, type Result } from "@/service/result";

export type CreateClientDto = {
  name: string;
};

export type UpdateClientDto = CreateClientDto & { id: number };

export async function getAll(): Promise<Result<Client[]>> {
  const clients = await prisma.client.findMany({
    orderBy: { name: "asc" },
  });

  return ok(clients);
}

export async function create(
  data: CreateClientDto,
): Promise<Result<Client>> {
  const client = await prisma.client.create({
    data: {
      name: data.name,
    },
  });

  return ok(client);
}

export async function update(
  data: UpdateClientDto,
): Promise<Result<Client>> {
  if (!data.id) {
    return err(serviceError.validation("クライアントIDが必要です。"));
  }

  const existingClient = await prisma.client.findFirst({
    where: { id: data.id },
  });
  if (!existingClient) {
    return err(
      serviceError.notFound("更新対象のクライアントが見つかりません。"),
    );
  }

  const client = await prisma.client.update({
    where: { id: data.id },
    data: { name: data.name },
  });

  return ok(client);
}

export async function remove(
  id: number,
): Promise<Result<null>> {
  if (!id) {
    return err(serviceError.validation("クライアントIDが必要です。"));
  }

  const existingClient = await prisma.client.findFirst({
    where: { id },
  });
  if (!existingClient) {
    return err(
      serviceError.notFound("削除対象のクライアントが見つかりません。"),
    );
  }

  await prisma.client.delete({ where: { id } });
  return ok(null);
}
