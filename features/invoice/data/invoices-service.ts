import prisma from "@/lib/prisma";
import type { InvoiceWithDetails } from "../types";

/**
 * Fetches invoices with detailed related data for a given user ID.
 *
 * @param userId The ID of the user.
 * @returns A promise that resolves to an array of InvoiceWithDetails objects.
 * @throws Will throw an error if database operations fail.
 */
export async function getInvoicesWithDetailsByUserId(userId: number): Promise<InvoiceWithDetails[]> {
  if (!userId) {
    console.warn("getInvoicesWithDetailsByUserId called with no userId");
    return [];
  }

  try {
    const invoices = await prisma.invoice.findMany({
      where: {
        userId: userId,
      },
      include: {
        client: true,
        billingInfo: true,
        invoiceItems: {
          include: {
            cleaningRecord: {
              include: {
                apartment: true,
              },
            },
          },
        },
      },
      orderBy: {
        issueDate: "desc",
      },
    });

    // Prisma does not automatically narrow nested nullability, so we cast to our domain type.
    return invoices as InvoiceWithDetails[];
  } catch (error) {
    console.error(`Error fetching invoices with details for user ID ${userId}:`, error);
    throw new Error("DATABASE_ERROR_FETCHING_INVOICES_WITH_DETAILS");
  }
}
