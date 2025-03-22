"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { InvoiceWithDetails } from "../types";
import dayjs from "dayjs";
import { Pagination } from "@/app/components/ui/pagination";
import { Card, CardContent } from "@/components/ui/card";
import { useMediaQuery } from "@/app/hooks/use-media-query";

interface InvoiceListProps {
  invoices: InvoiceWithDetails[];
}

// 1ページあたりの表示件数
const ITEMS_PER_PAGE = 10;

// 請求書一覧表示コンポーネント
const InvoiceList = ({ invoices }: InvoiceListProps) => {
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
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;
    setPaginatedInvoices(invoices.slice(start, end));
  }, [currentPage, invoices]);

  // 日付のフォーマット
  const formatDate = (date: Date) => {
    return dayjs(date).format("YYYY年MM月DD日");
  };

  // 金額のフォーマット
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("ja-JP", {
      style: "currency",
      currency: "JPY",
    }).format(amount);
  };

  // モバイル用の請求書カードを表示
  const renderMobileInvoiceCard = (invoice: InvoiceWithDetails) => (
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

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">請求書一覧</h2>

      {invoices.length === 0 ? (
        <p className="text-muted-foreground">請求書が見つかりません。</p>
      ) : isMobile ? (
        // モバイル用のカードレイアウト
        <div>
          {paginatedInvoices.map((invoice) => renderMobileInvoiceCard(invoice))}
        </div>
      ) : (
        // デスクトップ用のテーブルレイアウト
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
            {paginatedInvoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>#{invoice.id}</TableCell>
                <TableCell>{invoice.client.name}</TableCell>
                <TableCell>{invoice.billingMonth}</TableCell>
                <TableCell className="hidden sm:table-cell">
                  {formatDate(invoice.issueDate)}
                </TableCell>
                <TableCell className="hidden sm:table-cell text-right">
                  {formatCurrency(invoice.totalAmount)}
                </TableCell>
                <TableCell className="text-right">
                  <Link href={`/dashboard/invoice/${invoice.id}`}>
                    <Button variant="outline" size="sm">
                      表示
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* ページネーション */}
      {invoices.length > ITEMS_PER_PAGE && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
};

export default InvoiceList;
