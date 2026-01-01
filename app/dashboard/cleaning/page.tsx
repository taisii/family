"use client";

import { Suspense } from "react";
import { ErrorState, LoadingState } from "@/components/common";
import { DashboardBreadcrumb } from "@/components/dashboard-breadcrumb";
import { AddCleaningButton } from "./_components/add-cleaning-button";
import { CleaningList } from "./_components/cleaning-list";
import { useCleaningData } from "./_hooks/useCleaningData";

// データ表示用コンポーネント
function CleaningContent() {
  const {
    loading,
    error,
    cleaningRecords,
    currentMonthCleaningRecords,
    apartments,
    clients,
  } = useCleaningData();

  // ヘッダー部分
  const Header = () => (
    <div className="flex justify-between items-center mb-8">
      <div>
        <h1 className="text-3xl font-bold">清掃記録</h1>
        <p className="text-muted-foreground">
          清掃記録を管理し、追加・編集・削除できます。
        </p>
      </div>
      <AddCleaningButton
        apartments={apartments}
        clients={clients}
        currentMonthCleaningRecords={currentMonthCleaningRecords}
      />
    </div>
  );

  // データ表示部分
  const Content = () => {
    // エラー状態
    if (error)
      return (
        <ErrorState error={error} onRetry={() => window.location.reload()} />
      );

    // 初回ロード中
    if (loading) return <LoadingState message="データを読み込み中..." />;

    // データ表示
    return (
      <Suspense fallback={<LoadingState />}>
        <CleaningList
          cleaningRecords={cleaningRecords}
          currentMonthCleaningRecords={currentMonthCleaningRecords}
          apartments={apartments}
          clients={clients}
        />
      </Suspense>
    );
  };

  return (
    <>
      <Header />
      <Content />
    </>
  );
}

export default function CleaningPage() {
  return (
    <div className="container p-6">
      <DashboardBreadcrumb />
      <CleaningContent />
    </div>
  );
}
