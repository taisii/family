import { useState, useEffect } from "react";
import { toast } from "sonner";
import { BillingInfo } from "@prisma/client";
import { fetchBillingInfosAction } from "../actions";
import { useBillingInfoOperations } from "../_components/billing-info-operations-provider";

/**
 * 請求元情報管理に必要なデータを取得・管理するためのカスタムフック
 * @returns 請求元情報関連のデータと状態
 */
export function useBillingInfoData() {
  // データ状態
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [billingInfos, setBillingInfos] = useState<BillingInfo[]>([]);

  // 操作状態管理
  const { refreshCounter, isLoading, stopLoading } = useBillingInfoOperations();

  /**
   * データを取得する関数
   */
  const loadData = async (shouldStopLoadingAfter = false) => {
    try {
      setLoading(true);

      // データを取得
      const billingInfosResult = await fetchBillingInfosAction();

      // 請求元情報データの処理
      if (billingInfosResult.success && billingInfosResult.data) {
        setBillingInfos(billingInfosResult.data);
      } else {
        throw new Error(
          billingInfosResult.error || "請求元情報データの取得に失敗しました"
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
    billingInfos,
    refreshData,
  };
}
