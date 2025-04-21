import { useState, useEffect } from "react";
import { toast } from "sonner";
import axios, { AxiosError } from "axios";
import { Apartment, Client } from "@prisma/client";
import { InvoiceWithDetails } from "../types";

/**
 * 請求書データを取得・管理するためのカスタムフック
 * @returns 請求書関連のデータと状態
 */
export function useInvoiceData() {
  // データ状態
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<InvoiceWithDetails[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [apartments, setApartments] = useState<Apartment[]>([]);

  /**
   * すべてのデータを取得する
   */
  const loadData = async () => {
    try {
      setLoading(true);

      // 並列でデータを取得
      const [clientsResponse, apartmentsResponse, invoicesResponse] =
        await Promise.all([
          axios.get<Client[]>("/api/clients"),
          axios.get<Apartment[]>("/api/apartments"),
          axios.get<InvoiceWithDetails[]>("/api/invoices"),
        ]);

      setInvoices(invoicesResponse.data);
      setClients(clientsResponse.data);
      setApartments(apartmentsResponse.data);

      setError(null); // エラーがなければnullにリセット
    } catch (err) {
      let errorMessage = "データの取得中に予期せぬエラーが発生しました";
      if (axios.isAxiosError(err)) {
        // Axiosのエラーの場合、サーバーからのエラーメッセージを優先
        const axiosError = err as AxiosError<{ error?: string }>;
        errorMessage =
          axiosError.response?.data?.error ||
          axiosError.message ||
          errorMessage;
      } else if (err instanceof Error) {
        // その他のエラー
        errorMessage = err.message;
      }

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // 初回マウント時にデータをロード
  useEffect(() => {
    loadData();
  }, []);

  // 強制的にデータをリロードするための関数
  const refreshData = () => {
    loadData();
  };

  return {
    loading,
    error,
    invoices,
    clients,
    apartments,
    refreshData,
  };
}
