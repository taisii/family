import { redirect } from "next/navigation";
import { auth } from "@/auth";
import InvoiceCreationForm from "../_components/invoice-creation-form";
import { getAllClients } from "@/app/dashboard/clients/actions";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function CreateInvoicePage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // クライアント一覧を取得
  const clients = await getAllClients();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">新規請求書作成</h1>
        <Link href="/dashboard/invoice">
          <Button variant="outline">請求書一覧に戻る</Button>
        </Link>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm">
        <InvoiceCreationForm clients={clients} />
      </div>
    </div>
  );
}
