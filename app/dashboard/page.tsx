import { redirect } from "next/navigation";
import { auth } from "../../auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function Dashboard() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // ユーザーのロールを取得
  const user = await prisma.user.findUnique({
    where: { googleId: session.user?.email },
    select: { role: true },
  });

  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">アパート清掃業務管理システム</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* アパート管理カードはADMINユーザーのみに表示 */}
        {isAdmin && (
          <Card className="max-w-sm mx-auto w-full">
            <CardHeader>
              <CardTitle>アパート管理</CardTitle>
              <CardDescription>アパート情報の登録・編集</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-4">
                アパート情報を管理します。新しいアパートの登録や既存のアパート情報の編集ができます。
              </p>
              <Link href="/dashboard/apartments">
                <Button className="w-full">アパート一覧へ</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        <Card className="max-w-sm mx-auto w-full">
          <CardHeader>
            <CardTitle>清掃記録</CardTitle>
            <CardDescription>清掃業務の記録管理</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-4">
              清掃業務の記録を管理します。アパートごとの清掃記録の登録や確認ができます。
            </p>
            <Link href="/dashboard/cleaning">
              <Button className="w-full">清掃記録一覧へ</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="max-w-sm mx-auto w-full">
          <CardHeader>
            <CardTitle>請求書管理</CardTitle>
            <CardDescription>請求書の作成・確認</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-4">
              清掃記録から請求書を作成します。過去の請求書の確認や再発行も可能です。
            </p>
            <Link href="/dashboard/invoice">
              <Button className="w-full">請求書管理へ</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="max-w-sm mx-auto w-full">
          <CardHeader>
            <CardTitle>請求元情報管理</CardTitle>
            <CardDescription>請求元情報の登録・編集</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="mb-4">
              請求書の発行元情報を管理します。会社名、住所、銀行口座などの情報を登録できます。
            </p>
            <Link href="/dashboard/billingInfo">
              <Button className="w-full">請求元情報管理へ</Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="mt-10 max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>最近の活動</CardTitle>
            <CardDescription>最近登録された清掃記録</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              最近の清掃記録が表示されます（実装予定）
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
