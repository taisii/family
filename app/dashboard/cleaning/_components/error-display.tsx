"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

type ErrorDisplayProps = {
  errorMessage: string;
  isAuthError: boolean;
};

export function ErrorDisplay({ errorMessage, isAuthError }: ErrorDisplayProps) {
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
