import type {
  Apartment,
  BillingInfo,
  CleaningRecord,
  Client,
  Invoice,
  InvoiceItem,
} from "@prisma/client";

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
