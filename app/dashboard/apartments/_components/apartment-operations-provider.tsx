"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
} from "react";
import { OperationOverlay } from "@/components/common";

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
      <OperationOverlay isLoading={isLoading} message="データを更新中...">
        {children}
      </OperationOverlay>
    </ApartmentOperationsContext.Provider>
  );
}
