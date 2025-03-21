// アパートの型定義
export interface Apartment {
  id: string;
  name: string;
  address: string;
  contactPerson: string;
}

// 清掃記録の型定義
export interface CleaningRecord {
  id: string;
  apartmentId: string;
  apartmentName?: string;
  date: Date;
  unitPrice: number;
  quantity: number;
  amount: number;
  status: "active" | "cancelled";
}

// 請求書の型定義
export interface Invoice {
  id: string;
  apartmentId: string;
  apartmentName?: string;
  month: string; // 'YYYY-MM' 形式
  issueDate: Date;
  totalAmount: number;
  pdfUrl?: string;
  creator: string;
}
