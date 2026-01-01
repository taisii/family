import type { Apartment } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { serviceError } from "@/service/errors";
import { err, ok, type Result } from "@/service/result";

export type CreateApartmentDto = {
  name: string;
  clientId: number;
  unitPrice: number;
};

export type UpdateApartmentDto = CreateApartmentDto & { id: number };

export async function getAll(): Promise<Result<Apartment[]>> {
  const apartments = await prisma.apartment.findMany({
    include: {
      client: true,
    },
    orderBy: {
      name: "asc",
    },
  });

  return ok(apartments);
}

export async function create(
  data: CreateApartmentDto,
): Promise<Result<Apartment>> {
  const client = await prisma.client.findFirst({
    where: { id: data.clientId },
  });
  if (!client) {
    return err(serviceError.notFound("クライアントが見つかりません。"));
  }

  const apartment = await prisma.apartment.create({
    data: {
      name: data.name,
      clientId: data.clientId,
      unitPrice: data.unitPrice,
    },
  });

  return ok(apartment);
}

export async function update(
  data: UpdateApartmentDto,
): Promise<Result<Apartment>> {
  if (!data.id) {
    return err(serviceError.validation("物件IDが必要です。"));
  }

  const existingApartment = await prisma.apartment.findFirst({
    where: { id: data.id },
  });
  if (!existingApartment) {
    return err(
      serviceError.notFound("更新権限がないか、物件が見つかりません。"),
    );
  }

  const client = await prisma.client.findFirst({
    where: { id: data.clientId },
  });
  if (!client) {
    return err(serviceError.notFound("クライアントが見つかりません。"));
  }

  const apartment = await prisma.apartment.update({
    where: { id: data.id },
    data: {
      name: data.name,
      clientId: data.clientId,
      unitPrice: data.unitPrice,
    },
  });

  return ok(apartment);
}

export async function remove(
  id: number,
): Promise<Result<null>> {
  if (!id) {
    return err(serviceError.validation("物件IDが必要です。"));
  }

  const existingApartment = await prisma.apartment.findFirst({
    where: { id },
  });
  if (!existingApartment) {
    return err(
      serviceError.notFound("削除権限がないか、物件が見つかりません。"),
    );
  }

  await prisma.apartment.delete({ where: { id } });
  return ok(null);
}
