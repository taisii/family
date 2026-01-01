import type { StandardItem } from "@prisma/client";
import { NextResponse } from "next/server";
import { getAllByUserId } from "@/service/standardItems";
import {
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
} from "@/service/user";

export async function GET() {
  try {
    const currentUser = await getCurrentAuthenticatedUser({ id: true });

    const result = await getAllByUserId(currentUser.id);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.message },
        { status: result.error.statusCode },
      );
    }
    return NextResponse.json(result.data as StandardItem[]);
  } catch (error: unknown) {
    console.error("API Route Error fetching standard items:", error);
    let errorMessage = "標準項目の取得中にサーバーエラーが発生しました";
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
