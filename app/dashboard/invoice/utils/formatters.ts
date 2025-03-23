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
