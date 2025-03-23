"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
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

  const startLoading = useCallback(() => {
    console.log("BillingInfoOperations: Starting loading");
    setIsLoading(true);
  }, []);

  const stopLoading = useCallback(() => {
    console.log("BillingInfoOperations: Stopping loading");
    setIsLoading(false);
  }, []);

  // データの再読み込みをトリガーする関数
  const triggerRefresh = useCallback(() => {
    console.log("BillingInfoOperations: Triggering refresh");
    setRefreshCounter((prev) => prev + 1);
  }, []);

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
