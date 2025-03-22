"use client";

import { Suspense, useEffect, useState } from "react";
import { ApartmentList } from "./components/apartment-list";
import { AddApartmentButton } from "./components/add-apartment-button";
import {
  ApartmentOperationsProvider,
  useApartmentOperations,
} from "./components/apartment-operations-provider";
import { Client, Apartment } from "@prisma/client";
import { fetchApartmentsAction, fetchClientsAction } from "./actions";

// データ取得用のコンポーネントを分離
function ApartmentsContent() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apartments, setApartments] = useState<
    (Apartment & { client: Client })[]
  >([]);
  const [clients, setClients] = useState<Client[]>([]);

  // ApartmentOperationsProviderからrefreshCounterとisLoadingを取得
  const { refreshCounter, isLoading, stopLoading } = useApartmentOperations();

  // データ取得関数を分離して整理
  async function loadData(shouldStopLoadingAfter = false) {
    console.log(
      "loadData called, shouldStopLoadingAfter:",
      shouldStopLoadingAfter
    );
    try {
      setLoading(true);

      // Fetch data in parallel using server actions
      const [apartmentsResult, clientsResult] = await Promise.all([
        fetchApartmentsAction(),
        fetchClientsAction(),
      ]);

      // Handle apartments result
      if (apartmentsResult.success && apartmentsResult.data) {
        setApartments(apartmentsResult.data);
      } else {
        throw new Error(
          apartmentsResult.error || "アパートデータの取得に失敗しました"
        );
      }

      // Handle clients result
      if (clientsResult.success && clientsResult.data) {
        setClients(clientsResult.data);
      } else {
        throw new Error(
          clientsResult.error || "クライアントデータの取得に失敗しました"
        );
      }

      console.log("Data fetched successfully");
    } catch (err) {
      console.error("Failed to load data:", err);
      setError(
        err instanceof Error
          ? err.message
          : "データの取得中にエラーが発生しました"
      );
    } finally {
      setLoading(false);

      // 操作後のデータ取得完了時に必ずローディング状態を解除する
      if (shouldStopLoadingAfter) {
        console.log("Stopping loading after data fetch");
        stopLoading();
      }
    }
  }

  useEffect(() => {
    // 初回ロード時
    if (refreshCounter === 0 && !isLoading) {
      console.log("Initial data load");
      loadData(false);
      return;
    }

    // 操作完了後の再取得（refreshCounterが変更された場合）
    if (refreshCounter > 0) {
      console.log("Refresh triggered, isLoading:", isLoading);
      loadData(true); // 操作後のリロードでは、完了後に必ずstopLoadingを呼ぶ
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshCounter]);

  return (
    <>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">アパート管理</h1>
        <AddApartmentButton clients={clients} />
      </div>

      {/* ローディング状態の判定を修正 */}
      {isLoading ? (
        // 操作中はApartmentOperationsProviderのオーバーレイが表示されるので何も表示しない
        <ApartmentList apartments={apartments} clients={clients} />
      ) : loading ? (
        // データ読み込み中（操作完了後）
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mr-3"></div>
          <p>データを読み込み中...</p>
        </div>
      ) : error ? (
        // エラー表示
        <div className="p-4 border border-red-300 bg-red-50 rounded-md text-red-700">
          <p className="font-semibold">エラーが発生しました</p>
          <p>{error}</p>
        </div>
      ) : (
        // 通常表示
        <Suspense fallback={<div>Loading...</div>}>
          <ApartmentList apartments={apartments} clients={clients} />
        </Suspense>
      )}
    </>
  );
}

export default function ApartmentsPage() {
  return (
    <div className="container mx-auto px-4 py-10">
      <ApartmentOperationsProvider>
        <ApartmentsContent />
      </ApartmentOperationsProvider>
    </div>
  );
}
