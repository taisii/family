"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  PDFViewer,
  Font,
} from "@react-pdf/renderer";
import { InvoiceWithDetails } from "../types";
import dayjs from "dayjs";

// PDF用スタイル定義
const styles = StyleSheet.create({
  page: {
    padding: 50,
    fontSize: 12,
    fontFamily: "Noto Sans JP",
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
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
  addressBox: {
    marginTop: 20,
    marginBottom: 20,
    padding: 10,
    border: "1pt solid black",
  },
  table: {
    marginTop: 20,
    marginBottom: 20,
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
    paddingTop: 8,
    paddingBottom: 8,
  },
  tableCol1: {
    width: "5%",
  },
  tableCol2: {
    width: "40%",
  },
  tableCol3: {
    width: "15%",
    textAlign: "right",
  },
  tableCol4: {
    width: "15%",
    textAlign: "right",
  },
  tableCol5: {
    width: "25%",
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
  },
  totalValue: {
    width: "25%",
    textAlign: "right",
    fontWeight: "bold",
  },
  footer: {
    marginTop: 30,
    fontSize: 10,
    textAlign: "center",
  },
  memo: {
    marginTop: 30,
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  memoTitle: {
    fontWeight: "bold",
    marginBottom: 5,
  },
});

// Font registration
Font.register({
  family: "Noto Sans JP",
  src: "https://fonts.gstatic.com/s/notosansjp/v52/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFBEj75s.ttf",
});

interface InvoicePDFProps {
  invoice: InvoiceWithDetails;
}

// 請求書PDF表示コンポーネント
const InvoicePDF = ({ invoice }: InvoicePDFProps) => {
  const formatDate = (date: Date) => {
    return dayjs(date).format("YYYY年MM月DD日");
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("ja-JP", {
      style: "currency",
      currency: "JPY",
      currencyDisplay: "name",
    }).format(amount);
  };

  return (
    <PDFViewer style={{ width: "100%", height: "800px" }}>
      <Document>
        <Page size="A4" style={styles.page}>
          <View style={styles.header}>
            <Text style={styles.title}>請求書</Text>
            <View style={styles.row}>
              <Text style={styles.label}>請求書番号:</Text>
              <Text style={styles.value}>{invoice.id}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>発行日:</Text>
              <Text style={styles.value}>{formatDate(invoice.issueDate)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>請求月:</Text>
              <Text style={styles.value}>{invoice.billingMonth}</Text>
            </View>
          </View>

          <View style={styles.addressBox}>
            <Text style={{ fontWeight: "bold", marginBottom: 10 }}>
              {invoice.client.name} 様
            </Text>
            <Text>下記の通りご請求申し上げます。</Text>
          </View>

          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={styles.tableCol1}>No.</Text>
              <Text style={styles.tableCol2}>内容</Text>
              <Text style={styles.tableCol3}>単価</Text>
              <Text style={styles.tableCol4}>数量</Text>
              <Text style={styles.tableCol5}>金額</Text>
            </View>

            {invoice.invoiceItems.map((item, index) => (
              <View key={item.id} style={styles.tableRow}>
                <Text style={styles.tableCol1}>{index + 1}</Text>
                <Text style={styles.tableCol2}>
                  {item.description ||
                    `${item.cleaningRecord.apartment.name} 清掃`}
                </Text>
                <Text style={styles.tableCol3}>
                  {formatCurrency(item.unitPrice)}
                </Text>
                <Text style={styles.tableCol4}>{item.amount}</Text>
                <Text style={styles.tableCol5}>
                  {formatCurrency(item.unitPrice * item.amount)}
                </Text>
              </View>
            ))}

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>合計金額:</Text>
              <Text style={styles.totalValue}>
                {formatCurrency(invoice.totalAmount)}
              </Text>
            </View>
          </View>

          {invoice.memo && (
            <View style={styles.memo}>
              <Text style={styles.memoTitle}>備考:</Text>
              <Text>{invoice.memo}</Text>
            </View>
          )}

          <View style={styles.footer}>
            <Text>アパート清掃業務管理システム</Text>
            <Text>〒123-4567 東京都渋谷区代々木1-2-3</Text>
            <Text>TEL: 03-1234-5678 / Email: info@example.com</Text>
          </View>
        </Page>
      </Document>
    </PDFViewer>
  );
};

export default InvoicePDF;
