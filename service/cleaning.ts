import type { Apartment, CleaningRecord, Client } from "@prisma/client";
import { prisma } from "@/lib/prisma";

// Define a type for the cleaning record with included relations
export type CleaningRecordWithRelations = CleaningRecord & {
  apartment: Apartment | null; // Apartment can be null if not set
  client: Client | null; // Client can be null if not set
};

/**
 * Fetches cleaning records for a given user ID, including related apartment and client data.
 *
 * @param userId The ID of the user.
 * @returns A promise that resolves to an array of CleaningRecordWithRelations objects.
 * @throws Will throw an error if database operations fail.
 */
export async function getCleaningRecordsByUserId(
  userId: number,
): Promise<CleaningRecordWithRelations[]> {
  if (!userId) {
    console.warn("getCleaningRecordsByUserId called with no userId");
    return [];
  }

  try {
    const cleaningRecords = await prisma.cleaningRecord.findMany({
      where: { userId: userId },
      orderBy: { createdAt: "desc" },
      include: {
        apartment: true,
        client: true,
      },
    });
    return cleaningRecords as CleaningRecordWithRelations[]; // Cast to ensure relations are typed
  } catch (error) {
    console.error(
      `Error fetching cleaning records for user ID ${userId}:`,
      error,
    );
    throw new Error("DATABASE_ERROR_FETCHING_CLEANING_RECORDS");
  }
}
