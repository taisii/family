import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Apartment, Client } from "@prisma/client";
import axios from "axios";
import { CleaningRecordWithRelations } from "../types";
import { useCleaningOperations } from "../_components/cleaning-operations-provider";

/**
 * 今月の日付範囲を取得する
 */
const getCurrentMonthRange = () => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { startOfMonth, endOfMonth };
};

/**
 * 清掃データを取得・管理するためのカスタムフック
 * @returns 清掃記録関連のデータと状態
 */
export function useCleaningData() {
  // データ状態
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cleaningRecords, setCleaningRecords] = useState<
    CleaningRecordWithRelations[]
  >([]);
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  // 操作状態管理
  const { refreshCounter, isLoading, stopLoading } = useCleaningOperations();

  /**
   * すべてのデータを取得する
   */
  const loadData = async (shouldStopLoadingAfter = false) => {
    try {
      setLoading(true);

      // 並列でデータを取得
      const [cleaningRecordsResponse, apartmentsResponse, clientsResponse] =
        await Promise.all([
          axios.get("/api/cleaning"),
          axios.get("/api/apartments"),
          axios.get("/api/clients"),
        ]);

      setCleaningRecords(cleaningRecordsResponse.data);
      setApartments(apartmentsResponse.data);
      setClients(clientsResponse.data);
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

      // 操作後のデータ取得完了時にローディング状態を解除
      if (shouldStopLoadingAfter) {
        stopLoading();
      }
    }
  };

  useEffect(() => {
    // 初回ロード時
    if (refreshCounter === 0 && !isLoading) {
      loadData(false);
      return;
    }

    // 操作完了後の再取得（refreshCounterが変更された場合）
    if (refreshCounter > 0) {
      loadData(true); // 操作後のリロードでは、完了後に必ずstopLoadingを呼ぶ
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshCounter]);

  // 今月の清掃記録をフィルタリング
  const { startOfMonth, endOfMonth } = getCurrentMonthRange();
  const currentMonthCleaningRecords = cleaningRecords.filter((record) => {
    const cleaningDate = new Date(record.cleaningDate);
    return cleaningDate >= startOfMonth && cleaningDate <= endOfMonth;
  });

  return {
    loading,
    error,
    cleaningRecords,
    currentMonthCleaningRecords,
    apartments,
    clients,
    isOperationLoading: isLoading,
  };
}
