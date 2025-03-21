import { CleaningList } from "./components/cleaning-list";
import { getAllCleaningData } from "./actions";
import { ErrorDisplay } from "./components/error-display";

export default async function CleaningPage() {
  try {
    // サーバーアクションでデータを取得
    const { cleaningRecords, apartments, clients } = await getAllCleaningData();

    return (
      <div className="container p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">清掃記録</h1>
          <p className="text-muted-foreground">
            清掃記録を管理し、追加・編集・削除できます。
          </p>
        </div>

        <CleaningList
          cleaningRecords={cleaningRecords}
          apartments={apartments}
          clients={clients}
        />
      </div>
    );
  } catch (error: unknown) {
    // エラーメッセージに基づいてユーザーフレンドリーなメッセージを表示
    const errorMessage =
      error instanceof Error
        ? error.message
        : "データの読み込み中にエラーが発生しました";
    const isAuthError =
      errorMessage.includes("認証されていません") ||
      errorMessage.includes("ユーザーデータが見つかりません");

    return (
      <ErrorDisplay errorMessage={errorMessage} isAuthError={isAuthError} />
    );
  }
}
