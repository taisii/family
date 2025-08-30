import { Page, View, Text } from "@react-pdf/renderer";
import {
  InvoiceWithDetails,
  InvoiceItemWithDetails,
} from "@/app/dashboard/invoice/types";
import { styles } from "./pdf-styles";
import { PageHeader } from "./parts/page-header";
import { AddressInfo } from "./parts/address-info";
import { InvoiceSummary } from "./parts/invoice-summary";
import { ItemsTable } from "./parts/items-table";
import { PageFooter } from "./parts/page-footer";
import { Totals } from "./parts/totals";
import { BankInfo } from "./parts/bank-info";
import { Memo } from "./parts/memo";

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
