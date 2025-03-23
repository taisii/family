import dayjs from "dayjs";

/**
 * 日付を「YYYY年MM月DD日」形式にフォーマットする
 */
export function formatDate(date: Date): string {
  return dayjs(date).format("YYYY年MM月DD日");
}

/**
 * 金額を日本円表記にフォーマットする
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
  }).format(amount);
}

/**
 * 請求月（YYYYMM形式）を「YYYY年MM月」形式にフォーマットする
 */
export function formatBillingMonth(billingMonth: string): string {
  const year = billingMonth.substring(0, 4);
  const month = billingMonth.substring(4, 6);
  return `${year}年${month}月`;
}
