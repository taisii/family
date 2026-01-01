"use client";

import { PDFDownloadLink } from "@react-pdf/renderer";
import dayjs from "dayjs";
import { Download, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { InvoicePDFDocument } from "../../../../components/pdf/invoice-pdf-document";
import type { InvoiceWithDetails } from "../types";

interface InvoiceDirectDownloadProps {
  invoice: InvoiceWithDetails;
  variant?: "default" | "outline";
  size?: "default" | "sm" | "lg";
  className?: string;
  iconOnly?: boolean;
}

// 実際のダウンロードボタンコンポーネント
// このコンポーネントはクライアントサイドでのみ動作します
function InvoiceDirectDownloadButton({
  invoice,
  variant = "default",
  size = "default",
  className = "",
  iconOnly = false,
}: InvoiceDirectDownloadProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [downloadStarted, setDownloadStarted] = useState(false);

  const generateFileName = () => {
    const issueDate = dayjs(invoice.issueDate).format("YYYYMMDD");
    const clientName = invoice.client.name;
    const billingMonth = invoice.billingMonth;
    return `請求書_${clientName}_${billingMonth}_${issueDate}.pdf`;
  };

  // PDFダウンロード後にloadingステートをリセットする
  useEffect(() => {
    if (downloadStarted) {
      const timer = setTimeout(() => {
        setIsLoading(false);
        setDownloadStarted(false);
      }, 2000); // PDFの生成と保存にかかる時間を考慮

      return () => clearTimeout(timer);
    }
  }, [downloadStarted]);

  return (
    <PDFDownloadLink
      document={<InvoicePDFDocument invoice={invoice} />}
      fileName={generateFileName()}
      className={className}
    >
      {({ loading }) => (
        <Button
          variant={variant}
          size={size}
          disabled={loading || isLoading}
          onClick={() => {
            setIsLoading(true);
            setDownloadStarted(true);
          }}
          className={className}
        >
          {loading || isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {!iconOnly && <span className="ml-2">PDFを準備中...</span>}
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              {!iconOnly && <span className="ml-2">PDFダウンロード</span>}
            </>
          )}
        </Button>
      )}
    </PDFDownloadLink>
  );
}

// エクスポートされるラッパーコンポーネント
// ハイドレーション前の状態でもエラーにならないようにプレースホルダーを表示
export default function InvoiceDirectDownload(
  props: InvoiceDirectDownloadProps,
) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // サーバーサイドレンダリング時やハイドレーション前は単なるボタン表示
  if (!isMounted) {
    return (
      <Button
        variant={props.variant || "default"}
        size={props.size || "default"}
        className={props.className}
        disabled
      >
        <Download className="h-4 w-4" />
        {!props.iconOnly && <span className="ml-2">PDFダウンロード</span>}
      </Button>
    );
  }

  // クライアントサイドのみで実行されるコンポーネントを返す
  return <InvoiceDirectDownloadButton {...props} />;
}
