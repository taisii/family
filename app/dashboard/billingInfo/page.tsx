"use client";

import { Suspense } from "react";
import { BillingInfoList } from "./_components/billing-info-list";
import { AddBillingInfoButton } from "./_components/add-billing-info-button";
import {
  BillingInfoOperationsProvider,
  useBillingInfoOperations,
} from "./_components/billing-info-operations-provider";
import { useBillingInfoData } from "./_hooks/useBillingInfoData";
import { ErrorState } from "./_components/error-state";
import { LoadingState } from "./_components/loading-state";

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
  const { isLoading } = useBillingInfoOperations();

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
  if (loading && !isLoading) {
    return (
      <>
        <BillingInfoHeader />
        <LoadingState message="請求元情報データを読み込み中..." />
      </>
    );
  }

  // 通常表示（操作中はBillingInfoOperationsProviderのオーバーレイが表示される）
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
      <BillingInfoOperationsProvider>
        <BillingInfoContent />
      </BillingInfoOperationsProvider>
    </div>
  );
}
