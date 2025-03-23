"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  useEffect,
} from "react";
import { OperationOverlay } from "@/components/common";

type BillingInfoOperationsContextType = {
  isLoading: boolean;
  startLoading: () => void;
  stopLoading: () => void;
  triggerRefresh: () => void;
  refreshCounter: number;
};

const BillingInfoOperationsContext = createContext<
  BillingInfoOperationsContextType | undefined
>(undefined);

export function useBillingInfoOperations() {
  const context = useContext(BillingInfoOperationsContext);
  if (!context) {
    throw new Error(
      "useBillingInfoOperations must be used within BillingInfoOperationsProvider"
    );
  }
  return context;
}

type BillingInfoOperationsProviderProps = {
  children: ReactNode;
};

export function BillingInfoOperationsProvider({
  children,
}: BillingInfoOperationsProviderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [refreshCounter, setRefreshCounter] = useState(0);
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

  const startLoading = useCallback(() => {
    console.log("BillingInfoOperations: Starting loading");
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
  }, [isLoading, loadingTimeout]);

  const stopLoading = useCallback(() => {
    console.log("BillingInfoOperations: Stopping loading");
    setIsLoading(false);

    // タイムアウトがあればクリア
    if (loadingTimeout) {
      clearTimeout(loadingTimeout);
      setLoadingTimeout(null);
    }
  }, [loadingTimeout]);

  const triggerRefresh = useCallback(() => {
    console.log("BillingInfoOperations: Triggering refresh");
    // リフレッシュトリガー時は同時にローディングも停止
    stopLoading();
    setRefreshCounter((prev) => prev + 1);
  }, [stopLoading]);

  return (
    <BillingInfoOperationsContext.Provider
      value={{
        isLoading,
        startLoading,
        stopLoading,
        triggerRefresh,
        refreshCounter,
      }}
    >
      <OperationOverlay isLoading={isLoading} message="データを更新中...">
        {children}
      </OperationOverlay>
    </BillingInfoOperationsContext.Provider>
  );
}
