import useSWR from 'swr';
import { fetchCleaningRecords, fetchApartments, fetchClients } from '@/lib/fetchers'; // 作成したフェッチャーをインポート
// CleaningRecordWithRelations, Apartment, Client の型はフェッチャーの返り値やSWRの型引数で解決されるため、直接のインポートは不要

// APIエンドポイントのキー
const CLEANING_PAGE_DATA_KEY = '/api/cleaning-page-data'; // このキーは任意だが、データの内容を表すもの

// フェッチャー関数: 複数のデータを並行して取得
const fetchCleaningPageData = async () => {
  // fetchCleaningRecords などは URL を引数に取るが、SWRConfig のグローバル fetcher が
  // キー自体を URL として渡すため、ここではキーを直接渡す必要はない。
  // もし fetcher が URL を期待する場合は、キーを URL に合わせるか、
  // この関数内で fetchCleaningRecords('/api/cleaning') のように呼び出す。
  // ここでは SWRConfig の fetcher がキーをそのまま使うと仮定し、
  // 各 fetcher が内部で axios.get(key) を行うと想定。
  // ただし、lib/fetchers.ts の実装は axios.get(url) となっているので、
  // キーをURLに合わせるか、この関数でURLを渡す必要がある。
  // 今回はキーをURLに合わせる方針で、各SWRフックを個別に使う方がシンプルかもしれない。
  // 一旦、個別のSWRフックでデータを取得する形に変更する。

  // このアプローチは、複数の独立したデータを1つのローディング/エラー状態で管理したい場合に有効。
  // しかし、各データが独立してキャッシュ・再検証される方がSWRのメリットを活かしやすい場合もある。
  // 今回は、元のフックが3つのデータをまとめて扱っていたため、それに倣う。
  // ただし、キーの設計上、このままだとグローバルフェッチャーが '/api/cleaning-page-data' という
  // 存在しないエンドポイントを叩こうとする。
  // 解決策：このフェッチャー関数内で直接各APIを叩く。
  const [cleaningRecords, apartments, clients] = await Promise.all([
    fetchCleaningRecords('/api/cleaning'), // fetcherに関数を渡すので、ここでURLを指定
    fetchApartments('/api/apartments'),
    fetchClients('/api/clients'),
  ]);
  return { cleaningRecords, apartments, clients };
};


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
 * 清掃データを取得・管理するためのカスタムフック (SWR版)
 * @returns 清掃記録関連のデータと状態
 */
export function useCleaningData() {
  const { data, error, isLoading, mutate } = useSWR(
    CLEANING_PAGE_DATA_KEY, // SWRキー
    fetchCleaningPageData // フェッチャー関数
    // SWRオプション (例: { refreshInterval: 60000 } )
  );

  // useCleaningOperations はSWRのmutateで代替するため不要になる想定だが、
  // もしローディングオーバーレイなどのUI制御でisLoading以外の状態が必要な場合は残すことも検討。
  // 今回は一旦コメントアウト。
  // const { isLoading: isOperationLoading, stopLoading } = useCleaningOperations();

  // 今月の清掃記録をフィルタリング
  const { startOfMonth, endOfMonth } = getCurrentMonthRange();
  const currentMonthCleaningRecords = data?.cleaningRecords?.filter((record) => {
    const cleaningDate = new Date(record.cleaningDate);
    return cleaningDate >= startOfMonth && cleaningDate <= endOfMonth;
  }) ?? []; // dataがundefinedの場合は空配列

  return {
    loading: isLoading, // SWRのisLoadingを使用
    error: error ? (error.message || "データの取得中にエラーが発生しました") : null,
    cleaningRecords: data?.cleaningRecords ?? [],
    currentMonthCleaningRecords,
    apartments: data?.apartments ?? [],
    clients: data?.clients ?? [],
    // isOperationLoading: isOperationLoading, // 必要であれば
    refreshData: mutate, // SWRのmutate関数をリフレッシュ関数として提供
  };
}
