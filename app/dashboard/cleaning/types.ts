import type { Apartment, CleaningRecord, Client } from "@prisma/client";

/**
 * 関連オブジェクトを持つ清掃記録の型定義
 * アパートとクライアント情報を含む拡張型
 */
export type CleaningRecordWithRelations = CleaningRecord & {
  apartment?: Apartment | null;
  client?: Client | null;
};

/**
 * サーバーアクションからのレスポンス型
 * データ取得の結果をラップする汎用型
 * @template T - 取得するデータの型
 */
export type FetchResult<T> = {
  /** 操作が成功したかどうか */
  success: boolean;
  /** 成功時のデータ */
  data?: T;
  /** エラーメッセージ */
  error?: string;
};
