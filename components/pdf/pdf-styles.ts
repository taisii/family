import { StyleSheet, Font } from "@react-pdf/renderer";
import dayjs from "dayjs";

// フォント登録 - クライアントサイドでのみ実行
if (typeof window !== "undefined") {
  Font.register({
    family: "Noto Sans JP",
    src: "https://fonts.gstatic.com/s/notosansjp/v52/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFBEj75s.ttf",
  });
}

// PDF用共通スタイル定義
export const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 12,
    fontFamily: "Noto Sans JP",
  },
  header: {
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 0,
    textAlign: "center",
  },
  issueDate: {
    textAlign: "right",
    fontSize: 12,
  },
  row: {
    flexDirection: "row",
    marginBottom: 5,
  },
  label: {
    width: 120,
  },
  value: {
    flex: 1,
  },
  addressSection: {
    flexDirection: "row",
    marginTop: 10,
    marginBottom: 10,
  },
  addressText: {
    fontSize: 10,
  },
  clientInfo: {
    width: "50%",
  },
  companyInfo: {
    width: "50%",
    textAlign: "right",
  },
  addressBox: {
    marginTop: 5,
    marginBottom: 5,
    padding: 8,
    border: "1pt solid black",
  },
  clientName: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 2,
  },
  clientNameUnderline: {
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    paddingBottom: 3,
    marginBottom: 5,
  },
  clientMessage: {
    fontSize: 10,
    marginTop: 3,
  },
  bankInfo: {
    marginTop: 10,
    marginBottom: 5,
    padding: 8,
    border: "1pt solid black",
  },
  table: {
    marginTop: 10,
    marginBottom: 10,
    fontSize: 9, // ← ここでテーブル全体のフォントサイズを指定
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    paddingBottom: 5,
    fontWeight: "bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    paddingTop: 4,
    paddingBottom: 4,
    minHeight: 16,
  },
  tableCol1: {
    width: "20%",
  },
  tableCol2: {
    width: "35%",
  },
  tableCol3: {
    width: "15%",
    textAlign: "right",
  },
  tableCol4: {
    width: "10%",
    textAlign: "right",
  },
  tableCol5: {
    width: "20%",
    textAlign: "right",
  },
  totalRow: {
    flexDirection: "row",
    marginTop: 10,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: "#000",
  },
  totalLabel: {
    width: "75%",
    textAlign: "right",
    fontWeight: "bold",
    fontSize: 14,
  },
  totalValue: {
    width: "25%",
    textAlign: "right",
    fontWeight: "bold",
    fontSize: 14,
  },
  subtotalRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#000",
    paddingTop: 5,
  },
  taxRow: {
    flexDirection: "row",
    marginTop: 5,
  },
  subtotalLabel: {
    width: "75%",
    textAlign: "right",
  },
  subtotalValue: {
    width: "25%",
    textAlign: "right",
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 40,
    right: 40,
    fontSize: 10,
    textAlign: "center",
  },
  memo: {
    marginTop: 15,
    padding: 8,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  memoTitle: {
    fontWeight: "bold",
    marginBottom: 5,
  },
  bold: {
    fontWeight: "bold",
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 5,
    marginTop: 10,
  },
  summaryBox: {
    marginTop: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#000",
    padding: 10,
    flexDirection: "row",
  },
  summaryItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  summaryLabel: {
    fontSize: 12,
    marginRight: 10,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "bold",
  },
  continuationIndicator: {
    position: "absolute",
    bottom: 40,
    right: 40,
    fontSize: 10,
    color: "gray",
  },
});

// フォーマット用ヘルパー関数
export const formatPDFDate = (date: Date) => {
  return dayjs(date).format("YYYY/MM/DD");
};

export const formatPDFCurrency = (amount: number) => {
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    currencyDisplay: "name",
  }).format(amount);
};

// 請求月の1日の日付を生成する関数
export const getFirstDayOfBillingMonth = (billingMonth: string) => {
  const year = billingMonth.substring(0, 4);
  const month = billingMonth.substring(4, 6);
  return new Date(`${year}-${month}-01T00:00:00`);
};
