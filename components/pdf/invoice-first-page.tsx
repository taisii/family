import { Page, Text, View } from "@react-pdf/renderer";
import type {
  InvoiceItemWithDetails,
  InvoiceWithDetails,
} from "@/app/dashboard/invoice/types";
import { AddressInfo } from "./parts/address-info";
import { BankInfo } from "./parts/bank-info";
import { InvoiceSummary } from "./parts/invoice-summary";
import { ItemsTable } from "./parts/items-table";
import { Memo } from "./parts/memo";
import { PageFooter } from "./parts/page-footer";
import { PageHeader } from "./parts/page-header";
import { Totals } from "./parts/totals";
import { styles } from "./pdf-styles";

interface InvoiceFirstPageProps {
  invoice: InvoiceWithDetails;
  items: InvoiceItemWithDetails[];
  pageNumber: number;
  totalPages: number;
  isLastPage: boolean;
}

const ITEMS_PER_PAGE = 15;

export const InvoiceFirstPage = ({
  invoice,
  items,
  pageNumber,
  totalPages,
  isLastPage,
}: InvoiceFirstPageProps) => {
  const emptyRows = isLastPage ? Math.max(0, ITEMS_PER_PAGE - items.length) : 0;

  return (
    <Page size="A4" style={styles.page}>
      <PageHeader issueDate={invoice.issueDate} />
      <AddressInfo invoice={invoice} />
      <InvoiceSummary invoice={invoice} />
      <ItemsTable invoice={invoice} items={items} emptyRows={emptyRows} />

      {isLastPage && (
        <View>
          <Totals invoice={invoice} />
          <BankInfo invoice={invoice} />
          <Memo memo={invoice.memo} />
        </View>
      )}

      {!isLastPage && (
        <>
          <Text style={styles.continuationIndicator}>（次項へ続く）</Text>
          <PageFooter pageNumber={pageNumber} totalPages={totalPages} />
        </>
      )}
    </Page>
  );
};
