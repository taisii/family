import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Start seeding the database...");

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

  // Create billing info
  const billingInfo = await prisma.billingInfo.create({
    data: {
      userId: user.id,
      name: "デフォルト請求先",
      billerName: "株式会社クリーンサービス",
      billerAddress: "東京都渋谷区渋谷1-1-1",
      bankName: "サンプル銀行",
      branchName: "渋谷支店",
      accountType: "普通",
      accountNumber: "12345678",
      accountHolder: "カ）クリーンサービス",
      isDefault: true,
      postalCode: "150-0001",
      address: "東京都渋谷区渋谷1-1-1",
    },
  });

  console.log(`Created billing info: ${billingInfo.name}`);

  // Create standard items
  const standardItems = await Promise.all([
    prisma.standardItem.create({
      data: {
        userId: user.id,
        name: "基本清掃料金",
        description: "基本的な清掃サービスの料金",
        defaultPrice: 3000,
        isActive: true,
      },
    }),
    prisma.standardItem.create({
      data: {
        userId: user.id,
        name: "交通費",
        description: "清掃スタッフの交通費",
        defaultPrice: 1000,
        isActive: true,
      },
    }),
  ]);

  console.log(`Created ${standardItems.length} standard items`);

  // Create clients
  const clients = await Promise.all([
    prisma.client.upsert({
      where: { id: 1 },
      update: {},
      create: {
        name: "サンプル不動産株式会社",
      },
    }),
    prisma.client.upsert({
      where: { id: 2 },
      update: {},
      create: {
        name: "ABC管理株式会社",
      },
    }),
  ]);

  console.log(`Created ${clients.length} clients`);

  // Create apartments
  const apartments = await Promise.all([
    prisma.apartment.upsert({
      where: { id: 1 },
      update: {},
      create: {
        name: "サンプルハイツ",
        clientId: clients[0].id,
        unitPrice: 5000,
      },
    }),
    prisma.apartment.upsert({
      where: { id: 2 },
      update: {},
      create: {
        name: "ABCマンション",
        clientId: clients[1].id,
        unitPrice: 6000,
      },
    }),
  ]);

  console.log(`Created ${apartments.length} apartments`);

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
        clientId: clients[0].id,
        userId: user.id,
        cleaningDate: today,
        amount: 2,
        isCancelled: false,
      },
    }),
    prisma.cleaningRecord.upsert({
      where: { id: 2 },
      update: {},
      create: {
        apartmentId: apartments[1].id,
        clientId: clients[1].id,
        userId: user.id,
        cleaningDate: lastMonth,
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
      clientId: clients[1].id,
      userId: user.id,
      billingInfoId: billingInfo.id,
      billingMonth: lastMonthName,
      totalAmount: 7000,
      memo: "初回請求書サンプル",
    },
  });

  console.log(
    `Created invoice for ${invoice.billingMonth} with total: ${invoice.totalAmount}円`
  );

  // Create invoice items
  const invoiceItems = await Promise.all([
    // 清掃記録に関連付けられた請求項目
    prisma.invoiceItem.create({
      data: {
        invoiceId: invoice.id,
        itemType: "cleaning_record",
        cleaningRecordId: cleaningRecords[1].id,
        description: `${apartments[1].name}の清掃`,
        unitPrice: apartments[1].unitPrice,
        amount: cleaningRecords[1].amount,
      },
    }),
    // 標準項目に関連付けられた請求項目
    prisma.invoiceItem.create({
      data: {
        invoiceId: invoice.id,
        itemType: "standard_item",
        standardItemId: standardItems[1].id,
        description: standardItems[1].name,
        unitPrice: standardItems[1].defaultPrice,
        amount: 1,
      },
    }),
  ]);

  console.log(`Created ${invoiceItems.length} invoice items`);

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
