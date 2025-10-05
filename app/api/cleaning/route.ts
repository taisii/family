import { NextResponse } from "next/server";
import {
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
  DatabaseError,
} from "@/features/user";
import { getCleaningRecordsByUserId } from "@/features/cleaning";
import type { CleaningRecord } from "@prisma/client";

export async function GET() {
  try {
    const currentUser = await getCurrentAuthenticatedUser({ id: true });

    const cleaningRecords: CleaningRecord[] = await getCleaningRecordsByUserId(
      currentUser.id
    );
    return NextResponse.json(cleaningRecords);
  } catch (error: unknown) {
    console.error("API Route Error fetching cleaning records:", error);
    let errorMessage = "清掃記録の取得中にサーバーエラーが発生しました";
    let statusCode = 500;

    if (error instanceof SessionNotFoundError) {
      errorMessage = "認証されていません";
      statusCode = 401;
    } else if (error instanceof UserNotFoundError) {
      errorMessage = "ユーザーデータが見つかりません";
      statusCode = 404;
    } else if (error instanceof DatabaseError) {
      errorMessage = `清掃記録の取得中にデータベースエラーが発生しました: ${error.message}`;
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
