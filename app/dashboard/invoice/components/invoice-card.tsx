import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { InvoiceWithDetails } from "../types";
import { formatCurrency, formatDate } from "../utils/formatters";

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
          <Link href={`/dashboard/invoice/${invoice.id}`}>
            <Button variant="outline" size="sm">
              表示
            </Button>
          </Link>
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
