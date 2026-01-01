"use client";

import type { ReactNode } from "react";

type OperationOverlayProps = {
  isLoading: boolean;
  children?: ReactNode; // children をオプションに変更
  message?: string;
};

/**
 * 操作中のオーバーレイ表示コンポーネント
 * データ更新中などに内容を半透明にして、ローディングインジケーターを表示する
 */
export function OperationOverlay({
  isLoading,
  children,
  message = "データを更新中...",
}: OperationOverlayProps) {
  if (!isLoading) {
    return children ?? null; // children があればそれを返し、なければ何も返さない
  }

  // children がある場合は従来の動作
  if (children) {
    return (
      <div className="relative overflow-hidden w-full min-h-[300px]">
        {/* children がある場合、コンテナサイズはchildrenに依存する可能性があるためmin-hは状況による */}
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="bg-background/80 backdrop-blur-sm p-4 rounded-lg flex flex-col items-center">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-2"></div>
            <p className="text-sm text-muted-foreground">{message}</p>
          </div>
        </div>
        <div className="w-full overflow-hidden opacity-40">{children}</div>
      </div>
    );
  }

  // children がない場合は、画面全体を覆うようなローディング表示 (またはDialogContent内での中央表示)
  // ここではDialogContent内で使うことを想定し、中央に表示するスタイル
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-20">
      <div className="p-4 rounded-lg flex flex-col items-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-2"></div>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}
