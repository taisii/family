"use client";

import { Suspense } from "react";
import { ErrorState, LoadingState } from "@/components/common";
import { DashboardBreadcrumb } from "@/components/dashboard-breadcrumb";
import { AddBillingInfoButton } from "./_components/add-billing-info-button";
import { BillingInfoList } from "./_components/billing-info-list";
import { useBillingInfoData } from "./_hooks/useBillingInfoData";

/**
 * ヘッダーコンポーネント
 * タイトルとアクションボタンを表示
 */
function BillingInfoHeader() {
  return (
    <div className="flex justify-between items-center mb-8">
      <h1 className="text-3xl font-bold">請求元情報管理</h1>
      <AddBillingInfoButton />
    </div>
  );
}

/**
 * 請求元情報データを表示するコンポーネント
 * データの取得とロード状態管理はカスタムフックで行い、
 * このコンポーネントではUI描画に集中します
 */
function BillingInfoContent() {
  const { loading, error, billingInfos, refreshData } = useBillingInfoData();

  // エラー状態
  if (error) {
    return (
      <>
        <BillingInfoHeader />
        <ErrorState error={error} onRetry={refreshData} />
      </>
    );
  }

  // データ読み込み中（初回）
  if (loading) {
    return (
      <>
        <BillingInfoHeader />
        <LoadingState message="請求元情報データを読み込み中..." />
      </>
    );
  }

  // 通常表示
  return (
    <>
      <BillingInfoHeader />
      <Suspense fallback={<LoadingState />}>
        <BillingInfoList billingInfos={billingInfos} />
      </Suspense>
    </>
  );
}

/**
 * 請求元情報管理ページのメインコンポーネント
 */
export default function BillingInfoPage() {
  return (
    <div className="container mx-auto px-4 py-10">
      <DashboardBreadcrumb />
      <BillingInfoContent />
    </div>
  );
}
