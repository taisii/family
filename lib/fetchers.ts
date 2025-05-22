import axios from "axios";
import type { InvoiceWithDetails } from "@/app/dashboard/invoice/types";
import type {
  Client,
  Apartment,
  CleaningRecord,
  BillingInfo,
  StandardItem,
} from "@prisma/client"; // StandardItem を追加

// グローバルフェッチャー (SWRConfigで設定したものと同じものをエクスポートしておくと便利)
export const globalFetcher = (url: string) =>
  axios.get(url).then((res) => res.data);

// 各APIエンドポイントに対応するフェッチャー関数
export const fetchInvoices = async (
  url: string
): Promise<InvoiceWithDetails[]> => {
  const { data } = await axios.get<InvoiceWithDetails[]>(url);
  return data;
};

export const fetchClients = async (url: string): Promise<Client[]> => {
  const { data } = await axios.get<Client[]>(url);
  return data;
};

export const fetchApartments = async (url: string): Promise<Apartment[]> => {
  const { data } = await axios.get<Apartment[]>(url);
  return data;
};

export const fetchCleaningRecords = async (
  url: string
): Promise<CleaningRecord[]> => {
  const { data } = await axios.get<CleaningRecord[]>(url);
  return data;
};

// 請求元情報用 (APIルート /api/billing-infos を作成する前提)
export const fetchBillingInfos = async (
  url: string
): Promise<BillingInfo[]> => {
  const { data } = await axios.get<BillingInfo[]>(url);
  return data;
};

// 標準項目用 (APIルート /api/standard-items を作成する前提)
export const fetchStandardItems = async (
  url: string
): Promise<StandardItem[]> => {
  const { data } = await axios.get<StandardItem[]>(url);
  return data;
};

// 未請求清掃記録用 (APIルート /api/unbilled-records/[clientId]/[billingMonth] を作成する前提)
// この型は app/dashboard/invoice/_components/cleaning-records-table.ts の CleaningRecordWithApartment と同じか、
// それをベースにしたAPIレスポンス用の型であるべきです。
// APIルートが CleaningRecord & { apartment: Apartment } を返すようになったので、それに合わせる。
// CleaningRecordWithApartment をインポートして使用する。
import type { CleaningRecordWithApartment } from "@/app/dashboard/invoice/_components/cleaning-records-table";

export const fetchUnbilledCleaningRecords = async (
  url: string
): Promise<CleaningRecordWithApartment[]> => {
  const { data } = await axios.get<CleaningRecordWithApartment[]>(url);
  return data;
};

// 必要に応じて他のエンティティ用のフェッチャーも追加
