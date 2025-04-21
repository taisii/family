import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { Apartment } from "@prisma/client"; // Import Apartment type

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

    // ユーザーIDに基づいて請求書を取得し、関連するクライアントIDを抽出
    const invoices = await prisma.invoice.findMany({
      where: { userId: user.id },
      select: { clientId: true }, // クライアントIDのみ選択
      distinct: ["clientId"], // 重複を除外
    });

    const clientIds = invoices.map((invoice) => invoice.clientId);

    // 抽出したクライアントIDに基づいてアパートを取得
    const apartments: Apartment[] = await prisma.apartment.findMany({
      where: {
        clientId: {
          in: clientIds, // 取得したクライアントIDのリストを使用
        },
      },
      orderBy: {
        name: "asc", // アパート名でソート (任意)
      },
    });

    return NextResponse.json(apartments);
  } catch (error) {
    console.error("API Route Error fetching apartments:", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "アパートデータの取得中にサーバーエラーが発生しました";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

// 必要に応じてOPTIONSメソッドを追加 (CORS対策など)
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*", // 必要に応じてオリジンを制限
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
