"use client";

import { PDFViewer } from "@react-pdf/renderer";
import type { InvoiceWithDetails } from "../../app/dashboard/invoice/types";
import { InvoicePDFDocument } from "./invoice-pdf-document";

interface InvoicePDFProps {
  invoice: InvoiceWithDetails;
}

// 請求書PDF表示コンポーネント
const InvoicePDF = ({ invoice }: InvoicePDFProps) => {
  return (
    <PDFViewer style={{ width: "100%", height: "800px" }}>
      <InvoicePDFDocument invoice={invoice} />
    </PDFViewer>
  );
};

export default InvoicePDF;
