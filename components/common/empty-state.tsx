"use client";

import { InboxIcon } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
};

/**
 * データが空の状態を表示するコンポーネント
 * リスト表示などでデータがない場合に使用する
 */
export function EmptyState({
  title = "データがありません",
  description,
  icon = <InboxIcon className="h-14 w-14 text-muted-foreground" />,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg bg-muted/50 px-6 py-10 text-center">
      <div className="mb-4">{icon}</div>
      <p className="text-lg font-medium text-foreground">{title}</p>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
