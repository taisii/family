import { NextResponse } from "next/server";
import { getCurrentAuthenticatedUserData } from "@/service/user";
import { getClientsByUserId } from "@/service/clients";
import type { Client } from "@prisma/client";

export async function GET() {
  try {
    // 1. Get authenticated user data (specifically the ID)
    const currentUser = await getCurrentAuthenticatedUserData({ id: true });

    if (!currentUser?.id) {
      return NextResponse.json(
        { error: "認証されていないか、ユーザーデータが見つかりません" },
        { status: 401 }
      );
    }

    // 2. Fetch clients using the user ID
    const clients: Client[] = await getClientsByUserId(currentUser.id);

    return NextResponse.json(clients);
  } catch (error: unknown) {
    console.error("API Route Error fetching clients:", error);
    let errorMessage = "クライアントデータの取得中にサーバーエラーが発生しました";
    let statusCode = 500;

    if (error instanceof Error) {
      if (error.message === "SESSION_NOT_FOUND") {
        errorMessage = "認証されていません";
        statusCode = 401;
      } else if (error.message === "DATABASE_ERROR_FIND_USER_BY_EMAIL") {
        errorMessage = "ユーザーデータが見つかりません";
        statusCode = 404;
      } else if (error.message === "DATABASE_ERROR_FETCHING_CLIENTS") {
        errorMessage = "クライアントデータの取得中にデータベースエラーが発生しました";
        // statusCode remains 500
      }
    }
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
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
