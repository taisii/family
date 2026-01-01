"use client";

import { Document } from "@react-pdf/renderer";
import { chunk } from "lodash";
import type { InvoiceWithDetails } from "../../app/dashboard/invoice/types";
import { InvoiceFirstPage } from "./invoice-first-page";
import { InvoiceFollowingPage } from "./invoice-following-page";
import { getFirstDayOfBillingMonth } from "./pdf-styles";

// 1ページ目に表示する明細の最大行数
const ITEMS_PER_FIRST_PAGE = 15;
// 2ページ目以降に表示する明細の最大行数
const ITEMS_PER_FOLLOWING_PAGE = 15;

export const InvoicePDFDocument = ({
  invoice,
}: {
  invoice: InvoiceWithDetails;
}) => {
  // SSRでのエラーを防ぐ
  if (typeof window === "undefined") {
    return null;
  }

  // 実施日順にソート
  const sortedItems = [...invoice.invoiceItems].sort((a, b) => {
    const dateA = a.cleaningRecord
      ? new Date(a.cleaningRecord.cleaningDate).getTime()
      : getFirstDayOfBillingMonth(invoice.billingMonth).getTime();
    const dateB = b.cleaningRecord
      ? new Date(b.cleaningRecord.cleaningDate).getTime()
      : getFirstDayOfBillingMonth(invoice.billingMonth).getTime();
    return dateA - dateB;
  });

  // データをページごとに分割
  const firstPageItems = sortedItems.slice(0, ITEMS_PER_FIRST_PAGE);
  const followingItems = sortedItems.slice(ITEMS_PER_FIRST_PAGE);
  const followingPagesChunks = chunk(followingItems, ITEMS_PER_FOLLOWING_PAGE);

  const allPagesData = [firstPageItems, ...followingPagesChunks].filter(
    (page) => page.length > 0,
  );
  const totalPages = allPagesData.length;

  return (
    <Document>
      {allPagesData.map((items, pageIndex) => {
        const isLastPage = pageIndex === totalPages - 1;
        const pageNumber = pageIndex + 1;
        const pageKey = `invoice-${invoice.id}-page-${pageNumber}`;

        if (pageIndex === 0) {
          return (
            <InvoiceFirstPage
              key={pageKey}
              invoice={invoice}
              items={items}
              pageNumber={pageNumber}
              totalPages={totalPages}
              isLastPage={isLastPage}
            />
          );
        } else {
          return (
            <InvoiceFollowingPage
              key={pageKey}
              invoice={invoice}
              items={items}
              pageNumber={pageNumber}
              totalPages={totalPages}
              isLastPage={isLastPage}
            />
          );
        }
      })}
    </Document>
  );
};
