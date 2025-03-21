import { CleaningList } from "./components/cleaning-list";
import { getAllCleaningData } from "./actions";
import Link from "next/link";
import { Button } from "@/components/ui/button";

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
      <div className="container p-6 flex flex-col items-center justify-center min-h-[50vh]">
        <div className="bg-red-50 border border-red-200 rounded-md p-6 max-w-md w-full text-center">
          <h2 className="text-xl font-semibold text-red-800 mb-2">
            エラーが発生しました
          </h2>
          <p className="text-red-600 mb-4">{errorMessage}</p>

          {isAuthError ? (
            <Link href="/login">
              <Button className="bg-red-600 hover:bg-red-700">
                ログインページへ戻る
              </Button>
            </Link>
          ) : (
            <Button
              className="bg-red-600 hover:bg-red-700"
              onClick={() => window.location.reload()}
            >
              再読み込み
            </Button>
          )}
        </div>
      </div>
    );
  }
}
