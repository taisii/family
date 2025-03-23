import React from "react";

/**
 * ローディング状態を表示するコンポーネント
 * @param message 表示するメッセージ
 * @param className 追加のスタイルクラス名
 * @returns ローディング表示コンポーネント
 */
type LoadingStateProps = {
  message?: string;
  className?: string;
  size?: "small" | "medium" | "large";
};

export function LoadingState({
  message = "読み込み中...",
  className = "h-64",
  size = "medium",
}: LoadingStateProps) {
  // スピナーのサイズマップ
  const sizeMap = {
    small: "h-6 w-6",
    medium: "h-8 w-8",
    large: "h-10 w-10",
  };

  const spinnerSize = sizeMap[size];

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <div className="flex flex-col items-center">
        <div
          className={`animate-spin ${spinnerSize} border-4 border-primary border-t-transparent rounded-full mb-3`}
        ></div>
        {message && <p>{message}</p>}
      </div>
    </div>
  );
}

/**
 * エラー状態を表示するコンポーネント
 * @param error エラーメッセージ
 * @param title エラータイトル
 * @param variant エラー表示のバリアント
 * @returns エラー表示コンポーネント
 */
type ErrorStateProps = {
  error: string;
  title?: string;
  variant?: "error" | "warning" | "info";
};

export function ErrorState({
  error,
  title = "エラーが発生しました",
  variant = "error",
}: ErrorStateProps) {
  // バリアントによって色を変える
  const variantClasses = {
    error: "border-red-300 bg-red-50 text-red-700",
    warning: "border-yellow-300 bg-yellow-50 text-yellow-700",
    info: "border-blue-300 bg-blue-50 text-blue-700",
  };

  const classes = variantClasses[variant];

  return (
    <div className={`p-4 border rounded-md ${classes}`}>
      <p className="font-semibold">{title}</p>
      <p>{error}</p>
    </div>
  );
}
