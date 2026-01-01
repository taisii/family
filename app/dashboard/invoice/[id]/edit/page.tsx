import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAllClients } from "@/app/dashboard/clients/actions";
import { auth } from "@/auth";
import { DashboardBreadcrumb } from "@/components/dashboard-breadcrumb";
import { Button } from "@/components/ui/button";
import InvoiceEditForm from "../../_components/invoice-edit-form";
import { getInvoiceById } from "../../actions";

export default async function EditInvoicePage({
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

  // クライアント一覧を取得
  const clients = await getAllClients();

  return (
    <div className="container mx-auto px-4 py-8">
      <DashboardBreadcrumb currentPageLabel={`#${invoice.id} 編集`} />
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">請求書編集: #{invoice.id}</h1>
        <Link href={`/dashboard/invoice/${invoice.id}`}>
          <Button variant="outline">請求書詳細に戻る</Button>
        </Link>
      </div>

      <div className="bg-card p-6 rounded-lg shadow-sm">
        <InvoiceEditForm invoice={invoice} clients={clients} />
      </div>
    </div>
  );
}
