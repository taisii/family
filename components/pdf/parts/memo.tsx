import { Text, View } from "@react-pdf/renderer";
import { styles } from "../pdf-styles";

interface MemoProps {
  memo: string | null;
}

export const Memo = ({ memo }: MemoProps) => {
  if (!memo) {
    return null;
  }

  return (
    <View style={styles.memo}>
      <Text style={styles.memoTitle}>備考:</Text>
      <Text>{memo}</Text>
    </View>
  );
};
