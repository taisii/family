import { auth } from "./auth";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { IllustrationImage } from "./components/IllustrationImage";

export default async function Home() {
  const session = await auth();

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto text-center space-y-12">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">
            Welcome to Family App
          </h1>
          <p className="text-muted-foreground text-lg">
            安全で使いやすい家族向けアプリケーション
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
                  ログインに成功しました。JWT認証を使用してセキュアな接続が確立されています。
                </>
              ) : (
                <>
                  Google認証を使用して安全にログインできます。JWTトークンによりセキュリティが確保されています。
                </>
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
          <CardFooter className="flex justify-center">
            <Button asChild className="px-8">
              <Link href={session ? "/profile" : "/login"}>
                {session ? "プロフィールを表示" : "ログインする"}
              </Link>
            </Button>
          </CardFooter>
        </Card>

        <footer className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} Family App</span>
          <div className="h-4 w-px bg-border" />
          <Link href="/privacy" className="hover:underline underline-offset-4">
            プライバシーポリシー
          </Link>
          <div className="h-4 w-px bg-border" />
          <Link href="/terms" className="hover:underline underline-offset-4">
            利用規約
          </Link>
        </footer>
      </div>
    </div>
  );
}
