import { ClipboardList, Receipt, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth } from "../auth";
import { GoogleLoginButton } from "./components/GoogleLoginButton";
import { IllustrationImage } from "./components/IllustrationImage";

export default async function Home() {
  const session = await auth();

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto text-center space-y-12">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">
            アパート清掃業務管理システム
          </h1>
          <p className="text-muted-foreground text-lg">
            請求書作成の効率化・管理を実現するシステム
          </p>
        </div>

        <Card className="bg-card text-card-foreground">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">
              {session ? (
                <>こんにちは、{session.user.name || "ゲスト"}さん！</>
              ) : (
                <>ログインして利用を開始しましょう</>
              )}
            </CardTitle>
            <CardDescription>
              {session ? (
                <>
                  ログインに成功しました。業務管理システムをご利用いただけます。
                </>
              ) : (
                <>Google認証を使用して安全にログインできます。</>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="h-48 my-6 flex items-center justify-center">
              <IllustrationImage
                src={session ? "/images/welcome.svg" : "/images/login.svg"}
                alt={session ? "Welcome illustration" : "Login illustration"}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row justify-center gap-4 w-full px-4">
            {session ? (
              <>
                <Button asChild variant="default" className="w-full sm:w-auto">
                  <Link href="/dashboard">ダッシュボードへ進む</Link>
                </Button>
                <Button asChild variant="outline" className="w-full sm:w-auto">
                  <Link href="/profile">プロフィールを表示</Link>
                </Button>
              </>
            ) : (
              <GoogleLoginButton />
            )}
          </CardFooter>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-left">
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                <ClipboardList className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-lg">清掃記録管理</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm">
                日々の清掃作業を簡単に記録。アパートごとの作業履歴を一元管理できます。
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-left">
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                <Receipt className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-lg">請求書作成</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm">
                清掃記録から請求書を自動生成。PDF出力にも対応しています。
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-left">
            <CardHeader>
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-lg">収益可視化</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm">
                月別の請求額をダッシュボードで確認。ビジネスの状況を把握できます。
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-muted-foreground px-4">
          <span>© {new Date().getFullYear()} アパート清掃業務管理システム</span>
          <div className="h-4 w-px bg-border hidden sm:block" />
          <Link href="/privacy" className="hover:underline underline-offset-4">
            プライバシーポリシー
          </Link>
          <div className="h-4 w-px bg-border hidden sm:block" />
          <Link href="/terms" className="hover:underline underline-offset-4">
            利用規約
          </Link>
        </footer>
      </div>
    </div>
  );
}
