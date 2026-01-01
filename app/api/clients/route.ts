import type { Client } from "@prisma/client";
import { NextResponse } from "next/server";
import { getAll } from "@/service/clients";
import {
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
} from "@/service/user";

export async function GET() {
  try {
    await getCurrentAuthenticatedUser({ id: true });
    const result = await getAll();
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.message },
        { status: result.error.statusCode },
      );
    }
    return NextResponse.json(result.data as Client[]);
  } catch (error: unknown) {
    console.error("API Route Error fetching clients:", error);
    let errorMessage =
      "クライアントデータの取得中にサーバーエラーが発生しました";
    let statusCode = 500;

    if (error instanceof SessionNotFoundError) {
      errorMessage = "認証されていません";
      statusCode = 401;
    } else if (error instanceof UserNotFoundError) {
      errorMessage = "ユーザーデータが見つかりません";
      statusCode = 404;
    } else if (
      error instanceof Error &&
      error.message.startsWith("Incomplete user data")
    ) {
      errorMessage = "不完全なユーザーデータ";
    }

    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}

// OPTIONS method for CORS preflight requests
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*", // Restrict to specific origins if needed
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
