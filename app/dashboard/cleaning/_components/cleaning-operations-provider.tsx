"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { OperationOverlay } from "@/components/common";

type CleaningOperationsContextType = {
  refreshCounter: number;
  isLoading: boolean;
  startLoading: () => void;
  stopLoading: () => void;
  triggerRefresh: () => void;
};

const CleaningOperationsContext = createContext<
  CleaningOperationsContextType | undefined
>(undefined);

export function useCleaningOperations() {
  const context = useContext(CleaningOperationsContext);
  if (!context) {
    throw new Error(
      "useCleaningOperations must be used within a CleaningOperationsProvider"
    );
  }
  return context;
}

export function CleaningOperationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [refreshCounter, setRefreshCounter] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingTimeout, setLoadingTimeout] = useState<NodeJS.Timeout | null>(
    null
  );

  // 操作タイムアウト処理
  // DB操作中にエラーが発生して正しく停止されない場合に
  // 一定時間後に自動的にローディング状態を解除する
  useEffect(() => {
    return () => {
      // コンポーネントのアンマウント時にタイムアウトをクリア
      if (loadingTimeout) {
        clearTimeout(loadingTimeout);
      }
    };
  }, [loadingTimeout]);

  const startLoading = () => {
    setIsLoading(true);

    // 念のため、10秒後に自動的にローディングを停止するタイムアウトを設定
    if (loadingTimeout) {
      clearTimeout(loadingTimeout);
    }

    const timeout = setTimeout(() => {
      // 10秒経過してもロード中なら自動的に停止
      if (isLoading) {
        console.warn(
          "操作がタイムアウトしました。自動的にローディングを停止します。"
        );
        setIsLoading(false);
      }
    }, 10000); // 10秒

    setLoadingTimeout(timeout);
  };

  const stopLoading = () => {
    setIsLoading(false);

    // タイムアウトがあればクリア
    if (loadingTimeout) {
      clearTimeout(loadingTimeout);
      setLoadingTimeout(null);
    }
  };

  const triggerRefresh = () => {
    // リフレッシュトリガー時は同時にローディングも停止
    stopLoading();
    setRefreshCounter((prev) => prev + 1);
  };

  return (
    <CleaningOperationsContext.Provider
      value={{
        refreshCounter,
        isLoading,
        startLoading,
        stopLoading,
        triggerRefresh,
      }}
    >
      <OperationOverlay isLoading={isLoading} message="処理中...">
        {children}
      </OperationOverlay>
    </CleaningOperationsContext.Provider>
  );
}
