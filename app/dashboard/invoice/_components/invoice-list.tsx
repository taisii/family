"use client";

import { useState, useEffect } from "react";
import { InvoiceWithDetails } from "../types";
import { Pagination } from "@/app/components/ui/pagination";
import { useMediaQuery } from "@/app/hooks/use-media-query";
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

  // 請求書が存在しない場合のメッセージ
  const EmptyState = () => (
    <div className="p-6 text-center">
      <p className="text-muted-foreground mb-4">
        まだ請求書がありません。「新規作成」ボタンから請求書を作成してください。
      </p>
    </div>
  );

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

      {invoices.length === 0 ? (
        <EmptyState />
      ) : (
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
      )}
    </div>
  );
};
