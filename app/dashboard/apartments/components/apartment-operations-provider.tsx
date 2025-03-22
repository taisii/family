"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
} from "react";

type ApartmentOperationsContextType = {
  isLoading: boolean;
  startLoading: () => void;
  stopLoading: () => void;
  triggerRefresh: () => void;
  refreshCounter: number;
};

const ApartmentOperationsContext = createContext<
  ApartmentOperationsContextType | undefined
>(undefined);

export function useApartmentOperations() {
  const context = useContext(ApartmentOperationsContext);
  if (!context) {
    throw new Error(
      "useApartmentOperations must be used within ApartmentOperationsProvider"
    );
  }
  return context;
}

type ApartmentOperationsProviderProps = {
  children: ReactNode;
};

export function ApartmentOperationsProvider({
  children,
}: ApartmentOperationsProviderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [refreshCounter, setRefreshCounter] = useState(0);

  const startLoading = useCallback(() => {
    console.log("ApartmentOperations: Starting loading");
    setIsLoading(true);
  }, []);

  const stopLoading = useCallback(() => {
    console.log("ApartmentOperations: Stopping loading");
    setIsLoading(false);
  }, []);

  // 新しく追加：データの再読み込みをトリガーする関数
  const triggerRefresh = useCallback(() => {
    console.log("ApartmentOperations: Triggering refresh");
    setRefreshCounter((prev) => prev + 1);
  }, []);

  return (
    <ApartmentOperationsContext.Provider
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
    </ApartmentOperationsContext.Provider>
  );
}
