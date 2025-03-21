import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Start seeding the database...");

  // Create a client
  const client = await prisma.client.upsert({
    where: { id: 1 },
    update: {},
    create: {
      name: "サンプル不動産会社",
    },
  });

  console.log(`Created client: ${client.name}`);

  // Create apartments
  const apartments = await Promise.all([
    prisma.apartment.upsert({
      where: { id: 1 },
      update: {},
      create: {
        name: "サンプルアパート1",
        clientId: client.id,
      },
    }),
    prisma.apartment.upsert({
      where: { id: 2 },
      update: {},
      create: {
        name: "サンプルアパート2",
        clientId: client.id,
      },
    }),
  ]);

  console.log(`Created ${apartments.length} apartments`);

  // Create a sample user (admin)
  const user = await prisma.user.upsert({
    where: { googleId: "123456789" },
    update: {},
    create: {
      googleId: "123456789",
      role: "ADMIN",
    },
  });

  console.log(`Created user with role: ${user.role}`);

  // Create cleaning records
  const today = new Date();
  const lastMonth = new Date(
    today.getFullYear(),
    today.getMonth() - 1,
    today.getDate()
  );

  const cleaningRecords = await Promise.all([
    prisma.cleaningRecord.upsert({
      where: { id: 1 },
      update: {},
      create: {
        apartmentId: apartments[0].id,
        clientId: client.id,
        userId: user.id,
        cleaningDate: today,
        unitPrice: 5000,
        amount: 2,
        isCancelled: false,
      },
    }),
    prisma.cleaningRecord.upsert({
      where: { id: 2 },
      update: {},
      create: {
        apartmentId: apartments[1].id,
        clientId: client.id,
        userId: user.id,
        cleaningDate: lastMonth,
        unitPrice: 6000,
        amount: 1,
        isCancelled: false,
      },
    }),
  ]);

  console.log(`Created ${cleaningRecords.length} cleaning records`);

  // Create an invoice for last month
  const lastMonthName = new Date(today.getFullYear(), today.getMonth() - 1, 1)
    .toLocaleDateString("ja-JP", { year: "numeric", month: "2-digit" })
    .replace("/", "");

  const invoice = await prisma.invoice.upsert({
    where: { id: 1 },
    update: {},
    create: {
      clientId: client.id,
      billingMonth: lastMonthName,
      totalAmount: 6000,
      memo: "初回請求書サンプル",
      invoiceItems: {
        create: {
          cleaningRecordId: cleaningRecords[1].id,
          unitPrice: 6000,
          amount: 1,
        },
      },
    },
  });

  console.log(
    `Created invoice for ${invoice.billingMonth} with total: ${invoice.totalAmount}円`
  );

  console.log("Seeding finished successfully!");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    // Close Prisma connection
    await prisma.$disconnect();
  });
