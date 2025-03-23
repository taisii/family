import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Apartment, Client } from "@prisma/client";
import {
  fetchInvoicesAction,
  fetchClientsAction,
  fetchApartmentsAction,
} from "../actions";
import { InvoiceWithDetails, FetchResult } from "../types";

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
   * 結果を処理し、成功時にデータをセット、失敗時にはエラーをスロー
   */
  const handleFetchResult = <T>(
    result: FetchResult<T>,
    setter: (data: T) => void,
    errorMessage: string
  ) => {
    if (result.success && result.data) {
      setter(result.data);
    } else {
      throw new Error(result.error || errorMessage);
    }
  };

  /**
   * すべてのデータを取得する
   */
  const loadData = async () => {
    try {
      setLoading(true);

      // 並列でデータを取得
      const [invoicesResult, clientsResult, apartmentsResult] =
        await Promise.all([
          fetchInvoicesAction(),
          fetchClientsAction(),
          fetchApartmentsAction(),
        ]);

      // 各データの処理
      handleFetchResult(
        invoicesResult,
        setInvoices,
        "請求書データの取得に失敗しました"
      );

      handleFetchResult(
        clientsResult,
        setClients,
        "クライアントデータの取得に失敗しました"
      );

      handleFetchResult(
        apartmentsResult,
        setApartments,
        "アパートデータの取得に失敗しました"
      );

      setError(null);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "データの取得中にエラーが発生しました";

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
