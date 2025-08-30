"use client";

import { InvoiceWithDetails } from "@/app/dashboard/invoice/types";
import dynamic from "next/dynamic";

// PDFコンポーネントをクライアントサイドでのみ読み込む
const InvoicePDF = dynamic(
  () => import("./invoice-pdf"),
  {
    ssr: false,
    loading: () => <p className="text-center py-10">PDF読み込み中...</p>,
  }
);

interface InvoicePDFViewerProps {
  invoice: InvoiceWithDetails;
}

export default function InvoicePDFViewer({ invoice }: InvoicePDFViewerProps) {
  return <InvoicePDF invoice={invoice} />;
}
