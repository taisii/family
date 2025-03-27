"use client";

import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

type ErrorStateProps = {
  error: string;
  onRetry: () => void;
  title?: string;
};

/**
 * エラー状態表示コンポーネント
 * アプリケーション全体で共通して使用できるエラー表示
 */
export function ErrorState({
  error,
  onRetry,
  title = "エラーが発生しました",
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-destructive/10 rounded-lg">
      <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
      <h3 className="text-xl font-medium mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground text-center mb-4">{error}</p>
      <Button variant="outline" onClick={onRetry}>
        再試行
      </Button>
    </div>
  );
}
