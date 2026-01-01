import Link from "next/link";
import { redirect } from "next/navigation";
import { getAllClients } from "@/app/dashboard/clients/actions";
import { auth } from "@/auth";
import { DashboardBreadcrumb } from "@/components/dashboard-breadcrumb";
import { Button } from "@/components/ui/button";
import InvoiceCreationForm from "../_components/invoice-creation-form";

export default async function CreateInvoicePage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // クライアント一覧を取得
  const clients = await getAllClients();

  return (
    <div className="container mx-auto px-4 py-8">
      <DashboardBreadcrumb />
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">新規請求書作成</h1>
        <Link href="/dashboard/invoice">
          <Button variant="outline">請求書一覧に戻る</Button>
        </Link>
      </div>

      <div className="bg-card p-6 rounded-lg shadow-sm">
        <InvoiceCreationForm clients={clients} />
      </div>
    </div>
  );
}
