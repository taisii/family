import { Text, View } from "@react-pdf/renderer";
import { styles } from "../pdf-styles";
import { InvoiceWithDetails } from "@/app/dashboard/invoice/types";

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

interface AddressInfoProps {
  invoice: InvoiceWithDetails;
}

export const AddressInfo = ({ invoice }: AddressInfoProps) => {
  const billingInfo = invoice.billingInfo || fallbackBillingInfo;
  const companyName = billingInfo.billerName || billingInfo.name;

  return (
    <View style={styles.addressSection}>
      {/* 請求先（クライアント）情報 */}
      <View style={styles.clientInfo}>
        <Text style={styles.bold}>請求先:</Text>
        <View style={{ marginTop: 5, marginBottom: 5 }}>
          <View style={styles.clientNameUnderline}>
            <Text style={styles.clientName}>
              株式会社 {invoice.client.name} 様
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
  );
};
