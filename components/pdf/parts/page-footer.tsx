import { Text, View } from "@react-pdf/renderer";
import { styles } from "../pdf-styles";

interface PageFooterProps {
  pageNumber: number;
  totalPages: number;
}

export const PageFooter = ({ pageNumber, totalPages }: PageFooterProps) => (
  <View style={styles.footer}>
    <Text>
      {pageNumber} / {totalPages}
    </Text>
  </View>
);
