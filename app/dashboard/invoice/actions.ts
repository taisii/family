"use server";

import { revalidatePath } from "next/cache";
import { withAuthAction } from "@/lib/auth-wrapper";
import type { CreateInvoiceDto, UpdateInvoiceDto } from "@/service/invoices";
import * as invoiceService from "@/service/invoices";
import type { Result } from "@/service/result";
import type { InvoiceWithDetails } from "./types";

export async function getInvoiceById(
  id: number,
): Promise<Result<InvoiceWithDetails | null>> {
  return withAuthAction(async (user) => invoiceService.getById(user.id, id));
}

export async function createInvoice(
  data: CreateInvoiceDto,
): Promise<Result<InvoiceWithDetails>> {
  return withAuthAction(async (user) => {
    const result = await invoiceService.create(user.id, data);
    if (result.success) {
      revalidatePath("/dashboard/invoice");
    }
    return result;
  });
}

export async function updateInvoice(
  data: UpdateInvoiceDto,
): Promise<Result<InvoiceWithDetails>> {
  return withAuthAction(async (user) => {
    const result = await invoiceService.update(user.id, data);
    if (result.success) {
      revalidatePath("/dashboard/invoice");
    }
    return result;
  });
}
