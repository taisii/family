import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InvoiceWithDetails } from "../types";
import { formatCurrency, formatDate } from "../utils/formatters";
import { Eye, Download } from "lucide-react";
import dynamic from "next/dynamic";

// PDF ダウンロードコンポーネントを動的インポート
const InvoiceDirectDownload = dynamic(
  () => import("./invoice-direct-download"),
  {
    ssr: false,
    loading: () => (
      <Button variant="outline" size="sm" disabled>
        <Download className="h-4 w-4" />
      </Button>
    ),
  }
);

interface InvoiceCardProps {
  invoice: InvoiceWithDetails;
}

/**
 * モバイル用の請求書カードコンポーネント
 */
export function InvoiceCard({ invoice }: InvoiceCardProps) {
  return (
    <Card key={invoice.id} className="mb-4">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-semibold">#{invoice.id}</h3>
            <p className="text-sm text-muted-foreground">
              {formatDate(invoice.issueDate)}
            </p>
          </div>
          <div className="flex gap-2">
            <Link href={`/dashboard/invoice/${invoice.id}`}>
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4 mr-1" />
                表示
              </Button>
            </Link>
            <InvoiceDirectDownload
              invoice={invoice}
              variant="outline"
              size="sm"
              iconOnly={true}
            />
          </div>
        </div>
        <div className="pt-2 border-t mt-2">
          <p className="mb-1">
            <span className="font-medium">クライアント:</span>{" "}
            {invoice.client.name}
          </p>
          <p className="mb-1">
            <span className="font-medium">請求月:</span> {invoice.billingMonth}
          </p>
          <p className="font-semibold text-right mt-2">
            {formatCurrency(invoice.totalAmount)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
