import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const newApartmentData = [
  { name: "ローレル西船橋", unitPrice: 7500, category: "スカイシップ" },
  { name: "ローレル西新井栄町", unitPrice: 7500, category: "スカイシップ" },
  { name: "ローレル宝町", unitPrice: 7500, category: "スカイシップ" },
  { name: "ローレル三ノ輪", unitPrice: 7500, category: "スカイシップ" },
  { name: "ローレル一之江", unitPrice: 7500, category: "スカイシップ" },
  { name: "星野ハイツ", unitPrice: 7500, category: "スカイシップ" },
  { name: "ローレル坂下", unitPrice: 7500, category: "スカイシップ" },
  {
    name: "エステートピア・マーサ西新井",
    unitPrice: 7500,
    category: "スカイシップ",
  },
  { name: "ローレル妙典I", unitPrice: 7500, category: "グランドマスター" },
  { name: "ローレル妙典II", unitPrice: 7500, category: "グランドマスター" },
  { name: "ローレル西日暮里", unitPrice: 7500, category: "グランドマスター" },
  { name: "ローレル墨田", unitPrice: 7500, category: "グランドマスター" },
  { name: "ローレル梅田", unitPrice: 7500, category: "グランドマスター" },
  { name: "ローレル観音", unitPrice: 7500, category: "グランドマスター" },
  { name: "サンハイム浅見", unitPrice: 7500, category: "グランドマスター" },
  { name: "ローレル北習志野", unitPrice: 7500, category: "グランドマスター" },
  {
    name: "リアルジョイ袖ヶ浦壱番館",
    unitPrice: 7500,
    category: "グランドマスター",
  },
  {
    name: "リアルジョイ薬円台弐番館",
    unitPrice: 7500,
    category: "グランドマスター",
  },
  { name: "ローレル前原西", unitPrice: 7500, category: "グランドマスター" },
  { name: "ローレル柴又", unitPrice: 7500, category: "グランドマスター" },
  { name: "ブリック", unitPrice: 7500, category: "グランドマスター" },
  {
    name: "セジュール・ハッセブ",
    unitPrice: 7500,
    category: "グランドマスター",
  },
  { name: "ローレル前原東", unitPrice: 7500, category: "グランドマスター" },
  { name: "ルピナス船橋", unitPrice: 10000, category: "アトラスター" },
  { name: "ローレル湊町", unitPrice: 10000, category: "アトラスター" },
  { name: "Eフィールド", unitPrice: 7500, category: "アトラスター" },
  { name: "ランドヴィル船堀", unitPrice: 7500, category: "グラフィオタフ" },
  { name: "ランドヴィル幕張町", unitPrice: 7500, category: "グラフィオタフ" },
  {
    name: "ランドヴィル千住柳町",
    unitPrice: 7500,
    category: "リーチパートナーズ",
  },
  { name: "ルミエール平井", unitPrice: 7500, category: "スカイシップ" },
  { name: "ランドヴィル志茂", unitPrice: 7500, category: "グラフィオタフ" },
  { name: "ローレル平井", unitPrice: 7500, category: "グランドマスター" },
  { name: "ローレル野方", unitPrice: 7500, category: "スカイシップ" },
];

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
        description: "基本料金",
        defaultPrice: 100000,
        isActive: true,
      },
    }),
  ]);

  console.log(`Created ${standardItems.length} standard items`);

  console.log("Creating clients...");
  const clientNames = [
    "グランドマスター", // id: 1
    "スカイシップ", // id: 2
    "アトラスター", // id: 3
    "グラフィオタフ", // id: 4
    "リーチパートナーズ", // id: 5
  ];
  let nextClientId = 1;

  const clients = await Promise.all(
    clientNames.map((name) =>
      prisma.client.upsert({
        where: { id: nextClientId++ },
        update: {},
        create: {
          name: name,
        },
      }),
    ),
  );

  console.log(`Created ${clients.length} clients`);

  // クライアント名とIDのマッピングを作成
  const clientMap = clients.reduce(
    (map, client) => {
      map[client.name] = client.id;
      return map;
    },
    {} as Record<string, number>,
  );

  // Create apartments
  let nextApartmentId = 1;
  const apartmentPromises = newApartmentData.map((apt) => {
    // カテゴリに基づいてクライアントIDを取得
    const clientId = clientMap[apt.category] || clients[0].id;

    return prisma.apartment.upsert({
      where: { id: nextApartmentId++ },
      update: {},
      create: {
        name: apt.name,
        clientId: clientId,
        unitPrice: apt.unitPrice,
      },
    });
  });

  const apartments = await Promise.all(apartmentPromises);

  console.log(`Created ${apartments.length} apartments`);

  // サンプルデータ用のアパートメントを選択
  const sampleApartment1 = apartments[0];
  const sampleApartment2 = apartments[apartments.length > 1 ? 1 : 0];

  // Create cleaning records
  const today = new Date();
  const lastMonth = new Date(
    today.getFullYear(),
    today.getMonth() - 1,
    today.getDate(),
  );

  const cleaningRecords = await Promise.all([
    prisma.cleaningRecord.upsert({
      where: { id: 1 },
      update: {},
      create: {
        apartmentId: sampleApartment1.id,
        clientId: sampleApartment1.clientId,
        userId: user.id,
        cleaningDate: today,
        amount: sampleApartment1.unitPrice,
        isCancelled: false,
      },
    }),
    prisma.cleaningRecord.upsert({
      where: { id: 2 },
      update: {},
      create: {
        apartmentId: sampleApartment2.id,
        clientId: sampleApartment2.clientId,
        userId: user.id,
        cleaningDate: lastMonth,
        amount: sampleApartment2.unitPrice,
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
      clientId: sampleApartment2.clientId,
      userId: user.id,
      billingInfoId: billingInfo.id,
      billingMonth: lastMonthName,
      totalAmount: sampleApartment2.unitPrice + standardItems[0].defaultPrice,
      memo: "初回請求書サンプル",
    },
  });

  console.log(
    `Created invoice for ${invoice.billingMonth} with total: ${invoice.totalAmount}円`,
  );

  // Create invoice items
  const invoiceItems = await Promise.all([
    // 清掃記録に関連付けられた請求項目
    prisma.invoiceItem.create({
      data: {
        invoiceId: invoice.id,
        itemType: "cleaning_record",
        cleaningRecordId: cleaningRecords[1].id,
        description: `${sampleApartment2.name}の清掃`,
        unitPrice: sampleApartment2.unitPrice,
        amount: cleaningRecords[1].amount / sampleApartment2.unitPrice, // 金額から数量を計算
      },
    }),
    // 標準項目に関連付けられた請求項目
    prisma.invoiceItem.create({
      data: {
        invoiceId: invoice.id,
        itemType: "standard_item",
        standardItemId: standardItems[0].id,
        description: standardItems[0].name,
        unitPrice: standardItems[0].defaultPrice,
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
