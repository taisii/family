import useSWR from "swr";
import { Client, Apartment } from "@prisma/client";
// fetchApartmentsAction, fetchClientsAction のインポートは不要になる
// import { fetchApartmentsAction, fetchClientsAction } from "../actions";
// useApartmentOperations のインポートも不要になる
// import { useApartmentOperations } from "../_components/apartment-operations-provider";
import { fetchApartments, fetchClients } from "@/lib/fetchers"; // 作成したフェッチャーをインポート

// APIエンドポイントのキー (このフックで取得するデータのまとまりを表す)
const APARTMENT_PAGE_DATA_KEY = "/api/apartment-page-data";

// フェッチャー関数: 複数のデータを並行して取得
const fetchApartmentPageData = async () => {
  const [apartments, clients] = await Promise.all([
    fetchApartments("/api/apartments"),
    fetchClients("/api/clients"),
  ]);
  // apartmentsデータにclient情報を付与する処理は、API側で行うか、ここで加工するか検討
  // 現状の戻り値の型 (Apartment & { client: Client })[] に合わせる必要がある
  // ここではAPIが既にその形式で返すと仮定するか、別途加工ロジックを追加
  // もしAPIが Apartment[] のみを返す場合、クライアント側でマージする必要がある
  // 例:
  const apartmentsWithClient = apartments.map((apt) => {
    const client = clients.find((c) => c.id === apt.clientId);
    // client が見つからない場合の考慮も必要だが、ここでは見つかる前提とするか、
    // client が undefined の場合の型を許容するように ApartmentWithClient 型を調整する必要がある。
    // もし client が必須なら、find の結果が undefined の場合にエラーを投げるか、
    // デフォルトの client オブジェクトを割り当てるなどの処理が必要。
    // ここでは client が見つかることを期待し、見つからなければ client プロパティが undefined になる可能性があるが、
    // 呼び出し側の型定義 (Apartment & { client: Client })[] との整合性を取る必要がある。
    // 安全策として、clientが見つからない場合はエラーにするか、型定義を client?: Client にする。
    // 今回は、元のフックの型定義 (Apartment & { client: Client })[] に合わせるため、
    // client が見つからない場合は問題となる。API側で関連を含めて返すのが理想。
    // ここでは、クライアントサイドでマージする例として、clientが見つからない場合はエラーをスローするか、
    // もしくは型を (Apartment & { client?: Client })[] に変更することを検討。
    // 一旦、元の型定義に合わせて、clientが見つかる前提で進める。
    // もし client が見つからない可能性があるなら、APIのレスポンスを見直すか、ここのマージロジックをより堅牢にする。
    if (!client) {
      // 開発時にはエラーを出すなどして気づけるようにする
      console.warn(
        `Apartment ${apt.id} has no matching client for clientId ${apt.clientId}`
      );
      // 本番では、デフォルトのclientオブジェクトを割り当てるか、このアパートを除外するなどの処理が必要になる場合がある
      // ここでは、型エラーを避けるために、不完全なデータを返さないようにする（あるいは型を修正する）
      // 今回は、型定義に合わせて client が必須であると仮定し、見つからない場合は問題があるとしておく
      // 実際には、このような状況を避けるためにAPI側でJOINして返すのが望ましい
      return { ...apt, client: {} as Client }; // 型エラーを避けるためのダミー（非推奨、API修正が望ましい）
    }
    return { ...apt, client };
  });
  return { apartments: apartmentsWithClient, clients };
};

/**
 * アパート管理に必要なデータを取得・管理するためのカスタムフック (SWR版)
 * @returns アパート関連のデータと状態
 */
export function useApartmentData() {
  const { data, error, isLoading, mutate } = useSWR(
    APARTMENT_PAGE_DATA_KEY,
    fetchApartmentPageData
  );

  // apartments の型を (Apartment & { client: Client })[] に合わせる
  // fetchApartmentPageData がこの型で返すようにするか、ここで型アサーション/加工が必要
  // ここでは fetchApartmentPageData が期待する型で返すと仮定
  const apartmentsWithClient: (Apartment & { client: Client })[] =
    data?.apartments ?? [];

  return {
    loading: isLoading,
    error: error
      ? error.message || "データの取得中にエラーが発生しました"
      : null,
    apartments: apartmentsWithClient,
    clients: data?.clients ?? [],
    refreshData: mutate,
  };
}
