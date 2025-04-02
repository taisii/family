"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import { InvoiceWithDetails } from "../types";
import dayjs from "dayjs";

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
    marginTop: 15,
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
});

// フォント登録 - クライアントサイドでのみ実行されるように
// window が存在する場合にのみフォントを登録
if (typeof window !== "undefined") {
  Font.register({
    family: "Noto Sans JP",
    src: "https://fonts.gstatic.com/s/notosansjp/v52/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFBEj75s.ttf",
  });
}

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
  // billingMonth format: 'YYYYMM'
  const year = billingMonth.substring(0, 4);
  const month = billingMonth.substring(4, 6);
  return new Date(`${year}-${month}-01T00:00:00`);
};

// フォールバック値（billingInfoがない場合）
const fallbackBillingInfo = {
  name: "請求元情報が設定されていません",
  postalCode: "",
  address: "",
  billerName: "",
  billerAddress: "",
  bankName: "",
  branchName: "",
  accountType: "",
  accountNumber: "",
  accountHolder: "",
};

// 共通のPDFドキュメントコンポーネント
export const InvoicePDFDocument = ({
  invoice,
}: {
  invoice: InvoiceWithDetails;
}) => {
  // SSRでのエラーを防ぐための安全策
  if (typeof window === "undefined") {
    return null;
  }

  // 常に11行のテーブルを生成するための処理
  const tableItems = [...invoice.invoiceItems];
  const itemCount = tableItems.length;
  const emptyRowsCount = Math.max(0, 11 - itemCount);

  // 実施日順にソート
  tableItems.sort((a, b) => {
    const dateA = a.cleaningRecord
      ? new Date(a.cleaningRecord.cleaningDate).getTime()
      : getFirstDayOfBillingMonth(invoice.billingMonth).getTime();

    const dateB = b.cleaningRecord
      ? new Date(b.cleaningRecord.cleaningDate).getTime()
      : getFirstDayOfBillingMonth(invoice.billingMonth).getTime();

    return dateA - dateB;
  });

  // 空の行を追加して常に13行になるようにする
  const emptyRows = Array(emptyRowsCount).fill(null);

  // 請求者の情報（billingInfoから取得、またはフォールバック値を使用）
  const billingInfo = invoice.billingInfo || fallbackBillingInfo;

  // 会社名と担当者名のいずれかがある場合はそれを表示、なければname（BillingInfo名）を表示
  const companyName = billingInfo.billerName || billingInfo.name;

  // 支払い期限を計算
  // 月の10日以前なら当月末、それより後なら翌月末
  const dueDate = new Date(invoice.issueDate);
  const issueDateDay = dueDate.getDate();

  if (issueDateDay <= 10) {
    // 当月末を計算（翌月の0日 = 当月末）
    dueDate.setMonth(dueDate.getMonth() + 1);
    dueDate.setDate(0);
  } else {
    // 翌月末を計算
    dueDate.setMonth(dueDate.getMonth() + 2);
    dueDate.setDate(0);
  }

  // 消費税込みの総額を計算
  const taxAmount = Math.floor(invoice.totalAmount * 0.1);
  const totalWithTax = invoice.totalAmount + taxAmount;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>請求書</Text>
          <Text style={styles.issueDate}>
            発行日: {formatPDFDate(invoice.issueDate)}
          </Text>
        </View>

        {/* 請求先と請求元の情報 */}
        <View style={styles.addressSection}>
          {/* 請求先（クライアント）情報 */}
          <View style={styles.clientInfo}>
            <Text style={styles.bold}>請求先:</Text>
            <View style={{ marginTop: 5, marginBottom: 5 }}>
              <View style={styles.clientNameUnderline}>
                <Text style={styles.clientName}>
                  株式会社　{invoice.client.name} 様
                </Text>
              </View>
              <Text style={styles.clientMessage}>
                清掃代として、下記の通りご請求申し上げます。
              </Text>
            </View>
          </View>

          {/* 請求元（自社）情報 */}
          <View style={styles.companyInfo}>
            <Text style={styles.bold}>請求元:</Text>
            <View style={{ marginTop: 5 }}>
              {billingInfo.postalCode && (
                <Text style={styles.addressText}>
                  〒{billingInfo.postalCode}
                </Text>
              )}
              {billingInfo.address && (
                <Text style={styles.addressText}>{billingInfo.address}</Text>
              )}
              <Text style={{ fontWeight: "bold", fontSize: 14 }}>
                {companyName}
              </Text>
            </View>
          </View>
        </View>

        {/* 請求金額と支払期限のサマリーボックス */}
        <View style={styles.summaryBox}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>ご請求金額:</Text>
            <Text style={styles.summaryValue}>
              {formatPDFCurrency(totalWithTax)}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>お支払い期限:</Text>
            <Text style={styles.summaryValue}>{formatPDFDate(dueDate)}</Text>
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={styles.tableCol1}>実施日</Text>
            <Text style={styles.tableCol2}>内容</Text>
            <Text style={styles.tableCol3}>単価</Text>
            <Text style={styles.tableCol4}>数量</Text>
            <Text style={styles.tableCol5}>金額</Text>
          </View>

          {/* 実際の請求項目 */}
          {tableItems.map((item) => (
            <View key={item.id.toString()} style={styles.tableRow}>
              <Text style={styles.tableCol1}>
                {item.cleaningRecord
                  ? formatPDFDate(item.cleaningRecord.cleaningDate)
                  : formatPDFDate(
                      getFirstDayOfBillingMonth(invoice.billingMonth)
                    )}
              </Text>
              <Text style={styles.tableCol2}>
                {item.description || `${item.cleaningRecord?.apartment.name}`}
              </Text>
              <Text style={styles.tableCol3}>
                {formatPDFCurrency(item.unitPrice)}
              </Text>
              <Text style={styles.tableCol4}>{item.amount}</Text>
              <Text style={styles.tableCol5}>
                {formatPDFCurrency(item.unitPrice * item.amount)}
              </Text>
            </View>
          ))}

          {emptyRows.map((_, index) => (
            <View key={`empty-${index}`} style={styles.tableRow}>
              <Text style={styles.tableCol1}>　</Text>
              <Text style={styles.tableCol2}>　</Text>
              <Text style={styles.tableCol3}>　</Text>
              <Text style={styles.tableCol4}>　</Text>
              <Text style={styles.tableCol5}>　</Text>
            </View>
          ))}

          {/* 小計 */}
          <View style={styles.subtotalRow}>
            <Text style={styles.subtotalLabel}>小計:</Text>
            <Text style={styles.subtotalValue}>
              {formatPDFCurrency(invoice.totalAmount)}
            </Text>
          </View>

          {/* 消費税 */}
          <View style={styles.taxRow}>
            <Text style={styles.subtotalLabel}>消費税(10%):</Text>
            <Text style={styles.subtotalValue}>
              {formatPDFCurrency(taxAmount)}
            </Text>
          </View>

          {/* 合計 */}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>合計金額:</Text>
            <Text style={styles.totalValue}>
              {formatPDFCurrency(totalWithTax)}
            </Text>
          </View>
        </View>

        {/* 振込先情報 */}
        {(billingInfo.bankName || billingInfo.accountNumber) && (
          <View>
            <Text style={styles.subtitle}>お振込先</Text>
            <View style={styles.bankInfo}>
              {billingInfo.bankName && billingInfo.branchName && (
                <Text>
                  {billingInfo.bankName} {billingInfo.branchName}
                </Text>
              )}
              {billingInfo.accountType && billingInfo.accountNumber && (
                <Text>
                  {billingInfo.accountType} {billingInfo.accountNumber}
                </Text>
              )}
              {billingInfo.accountHolder && (
                <Text>口座名義: {billingInfo.accountHolder}</Text>
              )}
            </View>
            <Text style={{ fontSize: 10 }}>
              ※お振込手数料は貴社にてご負担いただきますようお願い申し上げます。
            </Text>
          </View>
        )}

        {/* 備考欄 */}
        {invoice.memo && (
          <View style={styles.memo}>
            <Text style={styles.memoTitle}>備考:</Text>
            <Text>{invoice.memo}</Text>
          </View>
        )}
      </Page>
    </Document>
  );
};
