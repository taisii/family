import { Text, View } from "@react-pdf/renderer";
import { styles, formatPDFCurrency } from "../pdf-styles";
import { InvoiceWithDetails } from "@/app/dashboard/invoice/types";

interface TotalsProps {
  invoice: InvoiceWithDetails;
}

export const Totals = ({ invoice }: TotalsProps) => {
  const taxAmount = Math.floor(invoice.totalAmount * 0.1);
  const totalWithTax = invoice.totalAmount + taxAmount;

  return (
    <View>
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
  );
};
