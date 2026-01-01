import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  // 表示するページリンクの数を決定
  const maxVisiblePages = 5;

  // ページリンクを生成するヘルパー関数
  const getPageNumbers = () => {
    if (totalPages <= maxVisiblePages) {
      // ページ数が少ない場合は全て表示
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    // 現在のページの周囲のページを表示
    const leftBound = Math.max(
      1,
      currentPage - Math.floor(maxVisiblePages / 2),
    );
    const rightBound = Math.min(totalPages, leftBound + maxVisiblePages - 1);

    // 左側の表示数を調整
    const adjustedLeftBound = Math.max(1, rightBound - maxVisiblePages + 1);

    const pages = Array.from(
      { length: rightBound - adjustedLeftBound + 1 },
      (_, i) => adjustedLeftBound + i,
    );

    // 省略記号の表示条件
    const showLeftEllipsis = adjustedLeftBound > 1;
    const showRightEllipsis = rightBound < totalPages;

    // 先頭と最後のページを追加
    if (showLeftEllipsis) {
      pages.unshift(-1); // -1は省略記号を表示するための特殊値
      pages.unshift(1);
    }

    if (showRightEllipsis) {
      pages.push(-2); // -2は右側の省略記号を表示するための特殊値
      pages.push(totalPages);
    }

    return pages;
  };

  // ページがない場合は何も表示しない
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex items-center justify-center space-x-2 mt-6">
      <Button
        variant="outline"
        size="icon"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="前のページ"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <div className="flex items-center space-x-2">
        {getPageNumbers().map((page) => {
          // 省略記号（左側）
          if (page === -1) {
            return (
              <div key="ellipsis-left" className="px-2">
                <MoreHorizontal className="h-4 w-4" />
              </div>
            );
          }

          // 省略記号（右側）
          if (page === -2) {
            return (
              <div key="ellipsis-right" className="px-2">
                <MoreHorizontal className="h-4 w-4" />
              </div>
            );
          }

          // ページボタン
          return (
            <Button
              key={`page-${page}`}
              variant={currentPage === page ? "default" : "outline"}
              size="sm"
              onClick={() => onPageChange(page)}
              aria-label={`${page}ページ目に移動`}
              aria-current={currentPage === page ? "page" : undefined}
            >
              {page}
            </Button>
          );
        })}
      </div>

      <Button
        variant="outline"
        size="icon"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="次のページ"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
