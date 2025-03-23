import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Client, Apartment } from "@prisma/client";
import { fetchApartmentsAction, fetchClientsAction } from "../actions";
import { useApartmentOperations } from "../_components/apartment-operations-provider";

/**
 * アパート管理に必要なデータを取得・管理するためのカスタムフック
 * @returns アパート関連のデータと状態
 */
export function useApartmentData() {
  // データ状態
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apartments, setApartments] = useState<
    (Apartment & { client: Client })[]
  >([]);
  const [clients, setClients] = useState<Client[]>([]);

  // 操作状態管理
  const { refreshCounter, isLoading, stopLoading } = useApartmentOperations();

  /**
   * データを取得する関数
   */
  const loadData = async (shouldStopLoadingAfter = false) => {
    try {
      setLoading(true);

      // 並列でデータを取得
      const [apartmentsResult, clientsResult] = await Promise.all([
        fetchApartmentsAction(),
        fetchClientsAction(),
      ]);

      // アパートデータの処理
      if (apartmentsResult.success && apartmentsResult.data) {
        setApartments(apartmentsResult.data);
      } else {
        throw new Error(
          apartmentsResult.error || "アパートデータの取得に失敗しました"
        );
      }

      // クライアントデータの処理
      if (clientsResult.success && clientsResult.data) {
        setClients(clientsResult.data);
      } else {
        throw new Error(
          clientsResult.error || "クライアントデータの取得に失敗しました"
        );
      }

      setError(null);
    } catch (err) {
      console.error("Failed to load data:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "データの取得中にエラーが発生しました";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);

      // 操作後のデータ取得完了時に必ずローディング状態を解除する
      if (shouldStopLoadingAfter) {
        stopLoading();
      }
    }
  };

  // 初回マウント時とrefreshCounter変更時にデータをロード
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
  }, [refreshCounter, isLoading]);

  // 強制的にデータをリロードするための関数
  const refreshData = () => {
    loadData(false);
  };

  return {
    loading,
    error,
    apartments,
    clients,
    refreshData,
  };
}
