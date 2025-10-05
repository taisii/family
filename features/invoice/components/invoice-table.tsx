import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { InvoiceWithDetails } from "../types";
import { formatBillingMonth, formatCurrency } from "../utils/formatters";
import { formatDate } from "../utils/formatters";
import { Eye, Download } from "lucide-react";
import dynamic from "next/dynamic";

// PDF ダウンロードコンポーネントを動的インポート
const InvoiceDirectDownload = dynamic(
  () =>
    import("./invoice-direct-download").then(
      (mod) => mod.InvoiceDirectDownload
    ),
  {
    ssr: false,
    loading: () => (
      <Button variant="outline" size="sm" disabled>
        <Download className="h-4 w-4" />
      </Button>
    ),
  }
);

interface InvoiceTableProps {
  invoices: InvoiceWithDetails[];
}

/**
 * デスクトップ用の請求書テーブルコンポーネント
 */
export function InvoiceTable({ invoices }: InvoiceTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>請求書番号</TableHead>
          <TableHead>クライアント</TableHead>
          <TableHead>請求月</TableHead>
          <TableHead className="hidden sm:table-cell">発行日</TableHead>
          <TableHead className="hidden sm:table-cell text-right">
            金額
          </TableHead>
          <TableHead className="text-right">アクション</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell>#{invoice.id}</TableCell>
            <TableCell>{invoice.client.name}</TableCell>
            <TableCell>{formatBillingMonth(invoice.billingMonth)}</TableCell>
            <TableCell className="hidden sm:table-cell">
              {formatDate(invoice.issueDate)}
            </TableCell>
            <TableCell className="hidden sm:table-cell text-right">
              {formatCurrency(invoice.totalAmount)}
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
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
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
