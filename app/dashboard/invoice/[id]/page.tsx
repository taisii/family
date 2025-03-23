import { redirect, notFound } from "next/navigation";
import { auth } from "@/auth";
import { getInvoiceById } from "../actions";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import InvoicePDFViewer from "../_components/invoice-pdf-viewer";
import InvoiceDirectDownload from "../_components/invoice-direct-download";

export default async function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();

  // 認証チェック
  if (!session) {
    redirect("/login");
  }

  // 請求書IDの取得
  const invoiceId = parseInt((await params).id);

  if (isNaN(invoiceId)) {
    notFound();
  }

  // 請求書データの取得
  const invoice = await getInvoiceById(invoiceId);

  if (!invoice) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <Link href="/dashboard/invoice">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">
            請求書 #{invoice.id} - {invoice.client.name}
          </h1>
        </div>
        <div className="hidden sm:block">
          <InvoiceDirectDownload invoice={invoice} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>請求書情報</CardTitle>
            <CardDescription>請求書の基本情報</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium">請求書番号</p>
                <p className="text-lg">#{invoice.id}</p>
              </div>
              <div>
                <p className="text-sm font-medium">クライアント</p>
                <p className="text-lg">{invoice.client.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium">請求月</p>
                <p className="text-lg">{invoice.billingMonth}</p>
              </div>
              <div>
                <p className="text-sm font-medium">発行日</p>
                <p className="text-lg">
                  {new Date(invoice.issueDate).toLocaleDateString("ja-JP")}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium">合計金額</p>
                <p className="text-lg font-bold">
                  {new Intl.NumberFormat("ja-JP", {
                    style: "currency",
                    currency: "JPY",
                  }).format(invoice.totalAmount)}
                </p>
              </div>
              {invoice.memo && (
                <div className="col-span-2">
                  <p className="text-sm font-medium">備考</p>
                  <p className="text-lg">{invoice.memo}</p>
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter className="sm:hidden">
            <InvoiceDirectDownload invoice={invoice} className="w-full" />
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>請求書PDF</CardTitle>
            <CardDescription>PDFプレビューと印刷</CardDescription>
          </CardHeader>
          <CardContent>
            <InvoicePDFViewer invoice={invoice} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
