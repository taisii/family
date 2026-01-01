import type { BillingInfo } from "@prisma/client";
import useSWR from "swr";
import { fetchBillingInfos } from "@/lib/fetchers";

const BILLING_INFOS_KEY = "/api/billing-infos";

/**
 * 請求元情報管理に必要なデータを取得・管理するためのカスタムフック (SWR版)
 * @returns 請求元情報関連のデータと状態
 */
export function useBillingInfoData() {
  const { data, error, isLoading, mutate } = useSWR<BillingInfo[]>(
    BILLING_INFOS_KEY,
    fetchBillingInfos,
  );

  return {
    loading: isLoading,
    error: error
      ? error.message || "請求元情報の取得中にエラーが発生しました"
      : null,
    billingInfos: data ?? [],
    refreshData: mutate,
  };
}
