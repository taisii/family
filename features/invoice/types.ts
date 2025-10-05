import {
  Client,
  Invoice,
  type InvoiceItem,
  CleaningRecord,
  Apartment,
  BillingInfo,
} from "@prisma/client";

export type { InvoiceItem };

/**
 * 請求書アイテムの拡張型
 * 清掃記録とアパート情報を含む
 */
export type InvoiceItemWithDetails = InvoiceItem & {
  cleaningRecord: CleaningRecord & {
    apartment: Apartment;
  };
};

/**
 * 関連オブジェクトを持つ請求書の型定義
 * クライアントと請求書アイテムの情報を含む拡張型
 */
export type InvoiceWithDetails = Invoice & {
  client: Client;
  invoiceItems: InvoiceItemWithDetails[];
  billingInfo?: BillingInfo;
};

/**
 * サーバーアクションの結果型
 * 成功時はデータを、失敗時はエラーメッセージを含む
 */
export interface FetchResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}
