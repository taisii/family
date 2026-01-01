import dayjs from "dayjs";
import useSWR from "swr";
import {
  fetchApartments,
  fetchCleaningRecords,
  fetchClients,
} from "@/lib/fetchers";

// APIエンドポイントのキー
const CLEANING_PAGE_DATA_KEY = "/api/cleaning-page-data"; // このキーは任意だが、データの内容を表すもの

// フェッチャー関数: 複数のデータを並行して取得
const fetchCleaningPageData = async () => {
  // SWRのキーは仮想キーとして使い、実際の取得はここで各APIを叩く。
  // fetchersはURLを受け取ってfetchで取得する実装になっているため、
  // ここで明示的にURLを指定する。
  const [cleaningRecords, apartments, clients] = await Promise.all([
    fetchCleaningRecords("/api/cleaning"),
    fetchApartments("/api/apartments"),
    fetchClients("/api/clients"),
  ]);
  return { cleaningRecords, apartments, clients };
};

/**
 * 清掃データを取得・管理するためのカスタムフック (SWR版)
 * @returns 清掃記録関連のデータと状態
 */
export function useCleaningData() {
  const { data, error, isLoading, mutate } = useSWR(
    CLEANING_PAGE_DATA_KEY, // SWRキー
    fetchCleaningPageData, // フェッチャー関数
    // SWRオプション (例: { refreshInterval: 60000 } )
  );

  // useCleaningOperations はSWRのmutateで代替するため不要になる想定だが、
  // もしローディングオーバーレイなどのUI制御でisLoading以外の状態が必要な場合は残すことも検討。
  // 今回は一旦コメントアウト。
  // const { isLoading: isOperationLoading, stopLoading } = useCleaningOperations();

  // 今月の清掃記録をフィルタリング
  const now = dayjs();
  const start = now.startOf("month").toDate();
  const end = now.endOf("month").toDate();

  const currentMonthCleaningRecords =
    data?.cleaningRecords?.filter((record) => {
      const cleaningDate = new Date(record.cleaningDate);
      return cleaningDate >= start && cleaningDate <= end;
    }) ?? []; // dataがundefinedの場合は空配列

  return {
    loading: isLoading, // SWRのisLoadingを使用
    error: error
      ? error.message || "データの取得中にエラーが発生しました"
      : null,
    cleaningRecords: data?.cleaningRecords ?? [],
    currentMonthCleaningRecords,
    apartments: data?.apartments ?? [],
    clients: data?.clients ?? [],
    // isOperationLoading: isOperationLoading, // 必要であれば
    refreshData: mutate, // SWRのmutate関数をリフレッシュ関数として提供
  };
}
