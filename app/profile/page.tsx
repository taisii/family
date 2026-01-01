"use client";

import { Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Profile() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="max-w-md mx-auto text-center">
          <CardHeader>
            <CardTitle className="text-2xl">ログインが必要です</CardTitle>
            <CardDescription>
              このページを表示するにはログインしてください。
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="max-w-2xl mx-auto">
        <CardHeader className="pb-4">
          <CardTitle className="text-2xl font-bold">プロフィール</CardTitle>
          <CardDescription>あなたのアカウント情報</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage
                src={session.user?.image || ""}
                alt={session.user?.name || "ユーザープロフィール"}
              />
              <AvatarFallback className="text-2xl">
                {session.user?.name?.charAt(0) || "U"}
              </AvatarFallback>
            </Avatar>

            <div>
              <h2 className="text-2xl font-bold mb-1">
                {session.user?.name || "ユーザー"}
              </h2>
              <p className="text-muted-foreground mb-3">
                {session.user?.email}
              </p>
              <Badge
                variant="outline"
                className="bg-green-50 text-green-700 border-green-200 flex w-fit items-center gap-1.5"
              >
                <span className="h-2 w-2 rounded-full bg-green-500"></span>
                認証済み
              </Badge>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t">
            <h3 className="text-lg font-semibold mb-4">認証情報</h3>
            <div className="bg-muted rounded-lg p-4 space-y-2">
              <div className="flex justify-between">
                <span className="font-medium text-sm">プロバイダー:</span>
                <span className="text-sm">Google</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-sm">JWT認証:</span>
                <span className="text-sm">有効</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium text-sm">セッション:</span>
                <span className="text-sm">アクティブ</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
