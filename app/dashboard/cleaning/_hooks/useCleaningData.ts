import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Apartment, Client } from "@prisma/client";
import {
  fetchCleaningRecordsAction,
  fetchApartmentsAction,
  fetchClientsAction,
} from "../actions";
import { CleaningRecordWithRelations, FetchResult } from "../types";
import { useCleaningOperations } from "../_components/cleaning-operations-provider";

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
  const loadData = async (shouldStopLoadingAfter = false) => {
    try {
      setLoading(true);

      // 並列でデータを取得
      const [cleaningRecordsResult, apartmentsResult, clientsResult] =
        await Promise.all([
          fetchCleaningRecordsAction(),
          fetchApartmentsAction(),
          fetchClientsAction(),
        ]);

      // 各データの処理
      handleFetchResult(
        cleaningRecordsResult,
        setCleaningRecords,
        "清掃記録の取得に失敗しました"
      );

      handleFetchResult(
        apartmentsResult,
        setApartments,
        "アパートデータの取得に失敗しました"
      );

      handleFetchResult(
        clientsResult,
        setClients,
        "クライアントデータの取得に失敗しました"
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

  return {
    loading,
    error,
    cleaningRecords,
    apartments,
    clients,
    // isOperationLoadingはexportはしているが、現在は使用しない
    isOperationLoading: isLoading,
  };
}
