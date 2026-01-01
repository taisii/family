"use client";

import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Pagination } from "@/app/components/ui/pagination";
import { useMediaQuery } from "@/app/hooks/use-media-query";
import { EmptyState } from "@/components/common";
import { Button } from "@/components/ui/button";
import type { InvoiceWithDetails } from "../types";
import { InvoiceCard } from "./invoice-card";
import { InvoiceTable } from "./invoice-table";

interface InvoiceListProps {
  invoices: InvoiceWithDetails[];
}

// 1ページあたりの表示件数
const ITEMS_PER_PAGE = 10;

/**
 * 請求書一覧表示コンポーネント
 * レスポンシブデザインに対応し、モバイルではカード表示、デスクトップではテーブル表示
 */
export const InvoiceList = ({ invoices }: InvoiceListProps) => {
  // ページネーション用の状態
  const [currentPage, setCurrentPage] = useState(1);
  const [paginatedInvoices, setPaginatedInvoices] = useState<
    InvoiceWithDetails[]
  >([]);
  const totalPages = Math.ceil(invoices.length / ITEMS_PER_PAGE);

  // メディアクエリのカスタムフック
  const isMobile = useMediaQuery("(max-width: 640px)");

  // ページ変更のハンドラ
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // 現在のページに応じて表示するデータを更新
  useEffect(() => {
    // 最新の請求書が上に来るようにソート
    const sortedInvoices = [...invoices].sort((a, b) => {
      // 作成日の降順で並べ替え
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    setPaginatedInvoices(sortedInvoices.slice(start, end));
  }, [currentPage, invoices]);

  // 請求書が存在しない場合は空の状態を表示
  if (invoices.length === 0) {
    return (
      <EmptyState
        title="請求書がありません"
        action={
          <Link href="/dashboard/invoice/create">
            <Button size="lg">
              <PlusCircle className="h-4 w-4" />
              最初の請求書を作成
            </Button>
          </Link>
        }
      />
    );
  }

  // ページネーション表示
  const PaginationControls = () => (
    <div className="mt-6">
      {invoices.length > ITEMS_PER_PAGE && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );

  return (
    <div>
      <h2 className="text-2xl font-bold p-6">請求書一覧</h2>

      <div className="p-4">
        {isMobile ? (
          // モバイル用のカードレイアウト
          <div>
            {paginatedInvoices.map((invoice) => (
              <InvoiceCard key={invoice.id} invoice={invoice} />
            ))}
          </div>
        ) : (
          // デスクトップ用のテーブルレイアウト
          <InvoiceTable invoices={paginatedInvoices} />
        )}

        <PaginationControls />
      </div>
    </div>
  );
};
