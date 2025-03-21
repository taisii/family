/* eslint-disable @typescript-eslint/no-explicit-any */
import { Apartment, CleaningRecord, Invoice } from "./types";
// Lintエラー回避のため、コメントアウトされているコード内でのみ使用する場合はインポートもコメントアウトします
// import { edgeConfig } from "./edge-config";

// モックデータ（Vercel Edge Configが使えるようになったら削除）
const mockApartments: Apartment[] = [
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

const mockCleaningRecords: CleaningRecord[] = [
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

const mockInvoices: Invoice[] = [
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

// アパート関連の関数
export async function getApartments() {
  // Edge Configを使用する部分
  /* 
  try {
    const apartments = await edgeConfig.get('apartments');
    if (!apartments) {
      return [];
    }
    
    // 日付の変換処理
    return apartments;
  } catch (error) {
    console.error("Failed to fetch apartments:", error);
    return [];
  }
  */

  // モックデータを返す
  return mockApartments;
}

export async function getApartmentById(id: string) {
  /*
  try {
    const apartments = await getApartments();
    return apartments.find((apartment: any) => apartment.id === id) || null;
  } catch (error) {
    console.error(`Failed to fetch apartment with id ${id}:`, error);
    return null;
  }
  */

  // モックデータから検索
  return mockApartments.find((apartment) => apartment.id === id) || null;
}

export async function saveApartment(apartment: any) {
  /*
  try {
    const apartments = await getApartments();
    const existingIndex = apartments.findIndex(
      (a: any) => a.id === apartment.id
    );

    if (existingIndex >= 0) {
      apartments[existingIndex] = apartment;
    } else {
      apartment.id = crypto.randomUUID();
      apartments.push(apartment);
    }

    // Edge Configに保存
    await edgeConfig.set('apartments', apartments);
    return apartment;
  } catch (error) {
    console.error("Failed to save apartment:", error);
    throw error;
  }
  */

  // モックに保存したふりをする
  console.log("Save apartment:", apartment);
  return apartment;
}

// 清掃記録関連の関数
export async function getCleaningRecords() {
  /*
  try {
    const records = await edgeConfig.get('cleaningRecords');
    if (!records) {
      return [];
    }
    
    // 日付の変換処理
    return records.map((record: any) => ({
      ...record,
      date: new Date(record.date)
    }));
  } catch (error) {
    console.error("Failed to fetch cleaning records:", error);
    return [];
  }
  */

  // モックデータを返す
  return mockCleaningRecords;
}

export async function getCleaningRecordById(id: string) {
  /*
  try {
    const records = await getCleaningRecords();
    return records.find((record: any) => record.id === id) || null;
  } catch (error) {
    console.error(`Failed to fetch cleaning record with id ${id}:`, error);
    return null;
  }
  */

  // モックデータから検索
  return mockCleaningRecords.find((record) => record.id === id) || null;
}

export async function saveCleaningRecord(record: any) {
  /*
  try {
    const records = await getCleaningRecords();
    const existingIndex = records.findIndex((r: any) => r.id === record.id);

    if (existingIndex >= 0) {
      records[existingIndex] = record;
    } else {
      record.id = crypto.randomUUID();
      records.push(record);
    }

    // Edge Configに保存
    await edgeConfig.set('cleaningRecords', records);
    return record;
  } catch (error) {
    console.error("Failed to save cleaning record:", error);
    throw error;
  }
  */

  // モックに保存したふりをする
  console.log("Save cleaning record:", record);
  return record;
}

// 請求書関連の関数
export async function getInvoices() {
  /*
  try {
    const invoices = await edgeConfig.get('invoices');
    if (!invoices) {
      return [];
    }
    
    // 日付の変換処理
    return invoices.map((invoice: any) => ({
      ...invoice,
      issueDate: new Date(invoice.issueDate)
    }));
  } catch (error) {
    console.error("Failed to fetch invoices:", error);
    return [];
  }
  */

  // モックデータを返す
  return mockInvoices;
}

export async function getInvoiceById(id: string) {
  /*
  try {
    const invoices = await getInvoices();
    return invoices.find((invoice: any) => invoice.id === id) || null;
  } catch (error) {
    console.error(`Failed to fetch invoice with id ${id}:`, error);
    return null;
  }
  */

  // モックデータから検索
  return mockInvoices.find((invoice) => invoice.id === id) || null;
}

export async function saveInvoice(invoice: any) {
  /*
  try {
    const invoices = await getInvoices();
    const existingIndex = invoices.findIndex((i: any) => i.id === invoice.id);

    if (existingIndex >= 0) {
      invoices[existingIndex] = invoice;
    } else {
      invoice.id = crypto.randomUUID();
      invoices.push(invoice);
    }

    // Edge Configに保存
    await edgeConfig.set('invoices', invoices);
    return invoice;
  } catch (error) {
    console.error("Failed to save invoice:", error);
    throw error;
  }
  */

  // モックに保存したふりをする
  console.log("Save invoice:", invoice);
  return invoice;
}
