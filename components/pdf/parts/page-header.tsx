import { Text, View } from "@react-pdf/renderer";
import { styles, formatPDFDate } from "../pdf-styles";

interface PageHeaderProps {
  issueDate: Date;
  showTitle?: boolean;
}

export const PageHeader = ({ issueDate, showTitle = true }: PageHeaderProps) => {
  if (showTitle) {
    return (
      <View style={styles.header}>
        <Text style={styles.title}>請求書</Text>
        <Text style={styles.issueDate}>
          発行日: {formatPDFDate(issueDate)}
        </Text>
      </View>
    );
  }

  // showTitleがfalseの場合、日付を右寄せにするための専用レイアウト
  return (
    <View style={{ ...styles.header, justifyContent: "flex-end" }}>
      <Text style={styles.issueDate}>発行日: {formatPDFDate(issueDate)}</Text>
    </View>
  );
};
