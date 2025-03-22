"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useInvoiceData } from "./_hooks/useInvoiceData";
import { InvoiceList } from "./_components/invoice-list";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { LoadingState, ErrorState } from "./_components/loading-state";

/**
 * ヘッダーコンポーネント
 * タイトルとアクションボタンを表示
 */
function InvoiceHeader() {
  return (
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
      <div>
        <h1 className="text-3xl font-bold">請求書管理</h1>
        <p className="text-muted-foreground">
          請求書を表示、作成、管理できます。
        </p>
      </div>
      <div className="flex gap-4">
        <Link href="/dashboard/invoice/create" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto">
            <PlusCircle className="mr-2 h-4 w-4" />
            新規作成
          </Button>
        </Link>
        <Link href="/dashboard" className="w-full sm:w-auto">
          <Button variant="outline" className="w-full sm:w-auto">
            ダッシュボードに戻る
          </Button>
        </Link>
      </div>
    </div>
  );
}

/**
 * 請求書一覧ページのメインコンポーネント
 */
export default function InvoicesPage() {
  const { loading, error, invoices, refreshData } = useInvoiceData();

  // エラー状態
  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <InvoiceHeader />
        <ErrorState error={error} onRetry={refreshData} />
      </div>
    );
  }

  // ロード中
  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <InvoiceHeader />
        <LoadingState message="請求書データを読み込み中..." />
      </div>
    );
  }

  // データ表示
  return (
    <div className="container mx-auto px-4 py-8">
      <InvoiceHeader />
      <Suspense fallback={<LoadingState />}>
        <div className="bg-white rounded-lg shadow-sm">
          <InvoiceList invoices={invoices} />
        </div>
      </Suspense>
    </div>
  );
}
