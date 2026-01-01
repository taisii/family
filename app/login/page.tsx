"use client";

import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// useSearchParamsを使用するコンポーネントを分離
function LoginContent() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    try {
      await signIn("google", { callbackUrl });
    } catch (error) {
      console.error("Login failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl font-bold">ログイン</CardTitle>
        <CardDescription>アカウントにログインして続行します</CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant="outline"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-3 h-11"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Image
              src="/google-icon.svg"
              alt="Google logo"
              width={20}
              height={20}
              className="h-5 w-5"
              onError={(e) => {
                // Fallback if image doesn't exist
                e.currentTarget.src = "https://www.google.com/favicon.ico";
              }}
            />
          )}
          <span>Googleでログイン</span>
        </Button>
      </CardContent>
    </Card>
  );
}

// ローディング状態表示用のフォールバックコンポーネント
function LoginFallback() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl font-bold">ログイン</CardTitle>
        <CardDescription>読み込み中...</CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant="outline"
          disabled={true}
          className="w-full flex items-center justify-center gap-3 h-11"
        >
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
          <span>読み込み中...</span>
        </Button>
      </CardContent>
    </Card>
  );
}

export default function Login() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-8">
      <Suspense fallback={<LoginFallback />}>
        <LoginContent />
      </Suspense>
    </div>
  );
}
