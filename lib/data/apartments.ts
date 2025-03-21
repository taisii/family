import { prisma } from "@/lib/prisma";

export async function getApartments() {
  try {
    const apartments = await prisma.apartment.findMany({
      include: {
        client: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return apartments;
  } catch (error) {
    console.error("Error fetching apartments:", error);
    return [];
  }
}

export async function getApartmentById(id: number) {
  try {
    const apartment = await prisma.apartment.findUnique({
      where: { id },
      include: {
        client: true,
      },
    });

    return apartment;
  } catch (error) {
    console.error("Error fetching apartment:", error);
    return null;
  }
}
