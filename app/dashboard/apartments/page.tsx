"use client";

import type { Client } from "@prisma/client";
import { useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import { useUserRole } from "@/app/hooks/useUserRole";
import { ErrorState, LoadingState } from "@/components/common";
import { DashboardBreadcrumb } from "@/components/dashboard-breadcrumb";
import { AddApartmentButton } from "./_components/add-apartment-button";
import { ApartmentList } from "./_components/apartment-list";
import { useApartmentData } from "./_hooks/useApartmentData";

/**
 * ヘッダーコンポーネント
 * タイトルとアクションボタンを表示
 */
function ApartmentHeader({ clients }: { clients: Client[] }) {
  const { isAdmin } = useUserRole();

  return (
    <div className="flex justify-between items-center mb-8">
      <h1 className="text-3xl font-bold">アパート管理</h1>
      {isAdmin && <AddApartmentButton clients={clients} />}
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
  const { isAdmin, isLoading: isRoleLoading } = useUserRole();
  const router = useRouter();

  // 管理者でない場合はダッシュボードにリダイレクト
  useEffect(() => {
    if (!isRoleLoading && !isAdmin) {
      router.push("/dashboard");
    }
  }, [isAdmin, isRoleLoading, router]);

  // ロールのロード中または非管理者（リダイレクト中）の場合はローディング表示
  if (isRoleLoading || !isAdmin) {
    return <LoadingState message="認証情報を確認中..." />;
  }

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
  if (loading) {
    return (
      <>
        <ApartmentHeader clients={clients} />
        <LoadingState message="アパートデータを読み込み中..." />
      </>
    );
  }

  // 通常表示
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
      <DashboardBreadcrumb />
      <ApartmentsContent />
    </div>
  );
}
