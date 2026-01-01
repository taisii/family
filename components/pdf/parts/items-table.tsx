import { Text, View } from "@react-pdf/renderer";
import type {
  InvoiceItemWithDetails,
  InvoiceWithDetails,
} from "@/app/dashboard/invoice/types";
import {
  formatPDFCurrency,
  formatPDFDate,
  getFirstDayOfBillingMonth,
  styles,
} from "../pdf-styles";

interface ItemsTableProps {
  invoice: InvoiceWithDetails;
  items: InvoiceItemWithDetails[];
  emptyRows?: number;
}

export const ItemsTable = ({
  invoice,
  items,
  emptyRows = 0,
}: ItemsTableProps) => {
  return (
    <View style={styles.table}>
      {/* Table Header */}
      <View style={styles.tableHeader}>
        <Text style={styles.tableCol1}>実施日</Text>
        <Text style={styles.tableCol2}>内容</Text>
        <Text style={styles.tableCol3}>単価</Text>
        <Text style={styles.tableCol4}>数量</Text>
        <Text style={styles.tableCol5}>金額</Text>
      </View>

      {/* Table Rows */}
      {items.map((item) => (
        <View key={item.id.toString()} style={styles.tableRow}>
          <Text style={styles.tableCol1}>
            {item.cleaningRecord
              ? formatPDFDate(item.cleaningRecord.cleaningDate)
              : formatPDFDate(getFirstDayOfBillingMonth(invoice.billingMonth))}
          </Text>
          <Text style={styles.tableCol2}>
            {item.description ||
              `${item.cleaningRecord?.apartment?.name ?? ""}`}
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

      {/* Empty Rows */}
      {Array.from({ length: emptyRows }, (_, index) => (
        <View key={`empty-row-${items.length + index}`} style={styles.tableRow}>
          <Text style={styles.tableCol1}> </Text>
          <Text style={styles.tableCol2}> </Text>
          <Text style={styles.tableCol3}> </Text>
          <Text style={styles.tableCol4}> </Text>
          <Text style={styles.tableCol5}> </Text>
        </View>
      ))}
    </View>
  );
};
