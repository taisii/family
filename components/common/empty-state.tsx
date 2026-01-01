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
  description = "表示できるデータが登録されていません。",
  icon = <InboxIcon className="h-12 w-12 text-muted-foreground mb-4" />,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-muted/50 rounded-lg">
      {icon}
      <p className="text-muted-foreground mb-2">{title}</p>
      <p className="text-sm text-muted-foreground text-center mb-4">
        {description}
      </p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
