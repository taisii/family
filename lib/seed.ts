// import { kv } from "@vercel/kv";
import { Apartment, CleaningRecord, Invoice } from "./types";

// 初期データ
const seedApartments: Apartment[] = [
  {
    id: "1",
    name: "サンシャインアパート",
    address: "東京都新宿区1-2-3",
    contactPerson: "山田太郎",
  },
  {
    id: "2",
    name: "グリーンヒルズ",
    address: "東京都渋谷区4-5-6",
    contactPerson: "佐藤次郎",
  },
  {
    id: "3",
    name: "ブルーオーシャン",
    address: "東京都港区7-8-9",
    contactPerson: "鈴木三郎",
  },
];

const seedCleaningRecords: CleaningRecord[] = [
  {
    id: "1",
    apartmentId: "1",
    date: new Date("2023-05-15"),
    unitPrice: 5000,
    quantity: 1,
    amount: 5000,
    status: "active",
  },
  {
    id: "2",
    apartmentId: "1",
    date: new Date("2023-05-22"),
    unitPrice: 5000,
    quantity: 1,
    amount: 5000,
    status: "active",
  },
  {
    id: "3",
    apartmentId: "2",
    date: new Date("2023-05-18"),
    unitPrice: 6000,
    quantity: 1,
    amount: 6000,
    status: "active",
  },
  {
    id: "4",
    apartmentId: "3",
    date: new Date("2023-05-10"),
    unitPrice: 7000,
    quantity: 1,
    amount: 7000,
    status: "cancelled",
  },
];

const seedInvoices: Invoice[] = [
  {
    id: "1",
    apartmentId: "1",
    month: "2023-05",
    issueDate: new Date("2023-05-31"),
    totalAmount: 10000,
    pdfUrl: "#",
    creator: "John Doe",
  },
  {
    id: "2",
    apartmentId: "2",
    month: "2023-05",
    issueDate: new Date("2023-05-31"),
    totalAmount: 6000,
    pdfUrl: "#",
    creator: "John Doe",
  },
  {
    id: "3",
    apartmentId: "3",
    month: "2023-04",
    issueDate: new Date("2023-04-30"),
    totalAmount: 14000,
    pdfUrl: "#",
    creator: "Jane Smith",
  },
];

// シード関数
export async function seedDatabase() {
  try {
    console.log("Seeding database... (モックモード)");

    // KV部分をコメントアウト
    /*
    // 既存データを削除
    await kv.del("apartments");
    await kv.del("cleaningRecords");
    await kv.del("invoices");
    
    // 新しいデータを挿入
    await kv.set("apartments", seedApartments);
    await kv.set("cleaningRecords", seedCleaningRecords);
    await kv.set("invoices", seedInvoices);
    */

    // 実際のKV操作は行わずにログだけ出す
    console.log("モックデータ:", {
      apartments: seedApartments,
      cleaningRecords: seedCleaningRecords,
      invoices: seedInvoices,
    });

    console.log("Database seeded successfully! (モックモード)");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}
