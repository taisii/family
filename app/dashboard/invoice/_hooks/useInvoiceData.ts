import useSWR from "swr";
import { fetchApartments, fetchClients, fetchInvoices } from "@/lib/fetchers"; // 作成したフェッチャーをインポート

// Apartment, Client, InvoiceWithDetails の型はフェッチャーの返り値やSWRの型引数で解決されるため、直接のインポートは不要

// APIエンドポイントのキー (このフックで取得するデータのまとまりを表す)
const INVOICE_PAGE_DATA_KEY = "/api/invoice-page-data";

// フェッチャー関数: 複数のデータを並行して取得
const fetchInvoicePageData = async () => {
  const [invoices, clients, apartments] = await Promise.all([
    fetchInvoices("/api/invoices"),
    fetchClients("/api/clients"),
    fetchApartments("/api/apartments"),
  ]);
  return { invoices, clients, apartments };
};

/**
 * 請求書データを取得・管理するためのカスタムフック (SWR版)
 * @returns 請求書関連のデータと状態
 */
export function useInvoiceData() {
  const { data, error, isLoading, mutate } = useSWR(
    INVOICE_PAGE_DATA_KEY, // SWRキー
    fetchInvoicePageData, // フェッチャー関数
  );

  return {
    loading: isLoading, // SWRのisLoadingを使用
    error: error
      ? error.message || "データの取得中にエラーが発生しました"
      : null,
    invoices: data?.invoices ?? [],
    clients: data?.clients ?? [],
    apartments: data?.apartments ?? [],
    refreshData: mutate, // SWRのmutate関数をリフレッシュ関数として提供
  };
}
