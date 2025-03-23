import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorStateProps {
  error: string;
  onRetry?: () => void;
}

/**
 * エラー状態を表示するコンポーネント
 */
export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <div className="p-4 border border-red-300 bg-red-50 rounded-md text-red-700">
      <div className="flex items-center mb-2">
        <AlertCircle className="h-5 w-5 mr-2" />
        <p className="font-semibold">エラーが発生しました</p>
      </div>
      <p className="mb-4">{error}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-2">
          <RefreshCw className="h-4 w-4 mr-2" />
          再試行
        </Button>
      )}
    </div>
  );
}
