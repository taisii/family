"use client";

type LoadingStateProps = {
  message?: string;
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
};

/**
 * ローディング状態表示コンポーネント
 * アプリケーション全体で共通して使用できるローディング表示
 */
export function LoadingState({
  message = "読み込み中...",
  size = "md",
  fullScreen = false,
}: LoadingStateProps) {
  // サイズに応じたクラス名マッピング
  const sizeClasses = {
    sm: "h-4 w-4 border-2",
    md: "h-8 w-8 border-4",
    lg: "h-12 w-12 border-4",
  };

  const loadingContent = (
    <div className="flex flex-col items-center justify-center p-8">
      <div
        className={`animate-spin ${sizeClasses[size]} border-primary border-t-transparent rounded-full mb-4`}
      ></div>
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
    </div>
  );

  // フルスクリーン表示の場合
  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
        {loadingContent}
      </div>
    );
  }

  return loadingContent;
}
