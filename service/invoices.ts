import type {
  Apartment,
  BillingInfo,
  CleaningRecord,
  Client,
  Invoice,
  InvoiceItem,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";

// Define a more precise type for Invoice with all its details
// This mirrors the includes used in the Prisma query.
export type InvoiceWithDetails = Invoice & {
  client: Client | null;
  billingInfo: BillingInfo | null;
  invoiceItems: (InvoiceItem & {
    cleaningRecord:
      | (CleaningRecord & {
          apartment: Apartment | null;
        })
      | null;
  })[];
};

/**
 * Fetches invoices with detailed related data for a given user ID.
 *
 * @param userId The ID of the user.
 * @returns A promise that resolves to an array of InvoiceWithDetails objects.
 * @throws Will throw an error if database operations fail.
 */
export async function getInvoicesWithDetailsByUserId(
  userId: number,
): Promise<InvoiceWithDetails[]> {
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

    // The type from prisma.invoice.findMany with these includes should match InvoiceWithDetails.
    // A cast might be needed if there are subtle differences or if strict type checking complains.
    return invoices as InvoiceWithDetails[];
  } catch (error) {
    console.error(
      `Error fetching invoices with details for user ID ${userId}:`,
      error,
    );
    throw new Error("DATABASE_ERROR_FETCHING_INVOICES_WITH_DETAILS");
  }
}
