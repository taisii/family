import { Text, View } from "@react-pdf/renderer";
import type { InvoiceWithDetails } from "@/app/dashboard/invoice/types";
import { formatPDFCurrency, formatPDFDate, styles } from "../pdf-styles";

interface InvoiceSummaryProps {
  invoice: InvoiceWithDetails;
}

export const InvoiceSummary = ({ invoice }: InvoiceSummaryProps) => {
  // 支払い期限を計算
  const dueDate = new Date(invoice.issueDate);
  const issueDateDay = dueDate.getDate();

  if (issueDateDay <= 10) {
    // 当月末を計算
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
  );
};
