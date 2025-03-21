import { prisma } from "@/lib/prisma";

export async function getClients() {
  try {
    const clients = await prisma.client.findMany({
      orderBy: {
        name: "asc",
      },
    });

    return clients;
  } catch (error) {
    console.error("Error fetching clients:", error);
    return [];
  }
}
