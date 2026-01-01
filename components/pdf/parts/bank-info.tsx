import { Text, View } from "@react-pdf/renderer";
import type { InvoiceWithDetails } from "@/app/dashboard/invoice/types";
import { styles } from "../pdf-styles";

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

interface BankInfoProps {
  invoice: InvoiceWithDetails;
}

export const BankInfo = ({ invoice }: BankInfoProps) => {
  const billingInfo = invoice.billingInfo || fallbackBillingInfo;

  if (!billingInfo.bankName && !billingInfo.accountNumber) {
    return null;
  }

  const bankDetails = [
    billingInfo.bankName,
    billingInfo.branchName,
    billingInfo.accountType,
    `No.${billingInfo.accountNumber}`,
    billingInfo.accountHolder ? `${billingInfo.accountHolder}` : null,
  ]
    .filter(Boolean)
    .join("　");

  return (
    <View>
      <Text style={styles.subtitle}>お振込先</Text>
      <View style={styles.bankInfo}>
        <Text>{bankDetails}</Text>
      </View>
      <Text style={{ fontSize: 10 }}>
        ※お振込手数料は貴社にてご負担いただきますようお願い申し上げます。
      </Text>
    </View>
  );
};
