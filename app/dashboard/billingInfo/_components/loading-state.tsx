"use client";

/**
 * ローディング状態表示コンポーネント
 */
export function LoadingState({
  message = "読み込み中...",
}: {
  message?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
