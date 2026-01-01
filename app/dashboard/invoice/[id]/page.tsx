import { ArrowLeft, Edit } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { DashboardBreadcrumb } from "@/components/dashboard-breadcrumb";
import InvoicePDFViewer from "@/components/pdf/invoice-pdf-viewer";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import InvoiceDirectDownload from "../_components/invoice-direct-download";
import { getInvoiceById } from "../actions";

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
  const invoiceId = parseInt((await params).id, 10);

  if (Number.isNaN(invoiceId)) {
    notFound();
  }

  // 請求書データの取得
  const result = await getInvoiceById(invoiceId);

  if (!result.success) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    notFound();
  }

  const invoice = result.data;

  return (
    <div className="container mx-auto px-4 py-8">
      <DashboardBreadcrumb
        currentPageLabel={`#${invoice.id} - ${invoice.client.name}`}
      />
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <Link href="/dashboard/invoice">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">
            #{invoice.id} - {invoice.client.name}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/dashboard/invoice/${invoice.id}/edit`}>
            <Button variant="outline" className="flex items-center gap-1">
              <Edit className="h-4 w-4" />
              <span>編集</span>
            </Button>
          </Link>
          <div className="hidden sm:block">
            <InvoiceDirectDownload invoice={invoice} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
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
