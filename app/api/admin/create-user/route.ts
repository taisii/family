import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 開発環境でのみ有効な管理者用API
// 本番環境では無効にすることを推奨
export async function POST(request: Request) {
  // 本番環境での実行を防止
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "本番環境では利用できません" },
      { status: 403 },
    );
  }

  try {
    const { email, role = "USER" } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: "メールアドレスは必須です" },
        { status: 400 },
      );
    }

    // 既存ユーザーを確認
    const existingUser = await prisma.user.findUnique({
      where: { googleId: email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "ユーザーは既に存在します", user: existingUser },
        { status: 200 },
      );
    }

    // 新規ユーザーを作成
    const newUser = await prisma.user.create({
      data: {
        googleId: email,
        role,
      },
    });

    return NextResponse.json(
      { message: "ユーザーを作成しました", user: newUser },
      { status: 201 },
    );
  } catch (error) {
    console.error("ユーザー作成エラー:", error);
    return NextResponse.json(
      { error: "ユーザー作成中にエラーが発生しました" },
      { status: 500 },
    );
  }
}
