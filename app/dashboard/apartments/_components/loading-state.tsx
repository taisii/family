/**
 * ローディング状態を表示するコンポーネント
 */
export function LoadingState({
  message = "データを読み込み中...",
}: {
  message?: string;
}) {
  return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mr-3"></div>
      <p>{message}</p>
    </div>
  );
}
