"use client";

import { Suspense } from "react";
import { Client } from "@prisma/client";
import { ApartmentList } from "./_components/apartment-list";
import { AddApartmentButton } from "./_components/add-apartment-button";
import {
  ApartmentOperationsProvider,
  useApartmentOperations,
} from "./_components/apartment-operations-provider";
import { useApartmentData } from "./_hooks/useApartmentData";
import { ErrorState } from "./_components/error-state";
import { LoadingState } from "./_components/loading-state";

/**
 * ヘッダーコンポーネント
 * タイトルとアクションボタンを表示
 */
function ApartmentHeader({ clients }: { clients: Client[] }) {
  return (
    <div className="flex justify-between items-center mb-8">
      <h1 className="text-3xl font-bold">アパート管理</h1>
      <AddApartmentButton clients={clients} />
    </div>
  );
}

/**
 * アパート管理データを表示するコンポーネント
 * データの取得とロード状態管理はカスタムフックで行い、
 * このコンポーネントではUI描画に集中します
 */
function ApartmentsContent() {
  const { loading, error, apartments, clients, refreshData } =
    useApartmentData();
  const { isLoading } = useApartmentOperations();

  // エラー状態
  if (error) {
    return (
      <>
        <ApartmentHeader clients={clients} />
        <ErrorState error={error} onRetry={refreshData} />
      </>
    );
  }

  // データ読み込み中（初回）
  if (loading && !isLoading) {
    return (
      <>
        <ApartmentHeader clients={clients} />
        <LoadingState message="アパートデータを読み込み中..." />
      </>
    );
  }

  // 通常表示（操作中はApartmentOperationsProviderのオーバーレイが表示される）
  return (
    <>
      <ApartmentHeader clients={clients} />
      <Suspense fallback={<LoadingState />}>
        <ApartmentList apartments={apartments} clients={clients} />
      </Suspense>
    </>
  );
}

/**
 * アパート管理ページのメインコンポーネント
 */
export default function ApartmentsPage() {
  return (
    <div className="container mx-auto px-4 py-10">
      <ApartmentOperationsProvider>
        <ApartmentsContent />
      </ApartmentOperationsProvider>
    </div>
  );
}
