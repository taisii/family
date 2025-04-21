import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();

    if (!session || !session.user || !session.user.email) {
      return NextResponse.json(
        { error: "認証されていません" },
        { status: 401 }
      );
    }

    const googleId = session.user.email;

    // ユーザーを検索
    const user = await prisma.user.findUnique({
      where: { googleId },
    });

    if (!user) {
      console.error(
        `API Route: 認証済みですが、ユーザーが見つかりません: ${googleId}`
      );
      return NextResponse.json(
        { error: "ユーザーデータが見つかりません" },
        { status: 404 }
      );
    }

    // ユーザーIDに基づいて清掃記録を取得
    const cleaningRecords = await prisma.cleaningRecord.findMany({
      where: { userId: user.id },
      orderBy: { cleaningDate: "desc" },
      include: {
        apartment: true,
        client: true,
      },
    });

    return NextResponse.json(cleaningRecords);
  } catch (error) {
    console.error("API Route Error fetching cleaning records:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "清掃記録の取得中にサーバーエラーが発生しました";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

// CORS対策のためのOPTIONSメソッド
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
