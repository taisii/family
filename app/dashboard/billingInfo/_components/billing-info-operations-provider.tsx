"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
} from "react";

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
      {isLoading ? (
        <div className="relative overflow-hidden w-full min-h-[300px]">
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="bg-background/80 backdrop-blur-sm p-4 rounded-lg flex flex-col items-center">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-2"></div>
              <p className="text-sm text-muted-foreground">データを更新中...</p>
            </div>
          </div>

          <div className="w-full overflow-hidden opacity-40">{children}</div>
        </div>
      ) : (
        children
      )}
    </BillingInfoOperationsContext.Provider>
  );
}
