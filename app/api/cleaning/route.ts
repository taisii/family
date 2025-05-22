import { NextResponse } from "next/server";
import { getCurrentAuthenticatedUserData } from "@/service/user";
import { getCleaningRecordsByUserId, type CleaningRecordWithRelations } from "@/service/cleaning";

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

    // 2. Fetch cleaning records using the user ID
    const cleaningRecords: CleaningRecordWithRelations[] = await getCleaningRecordsByUserId(currentUser.id);

    return NextResponse.json(cleaningRecords);
  } catch (error: unknown) {
    console.error("API Route Error fetching cleaning records:", error);
    let errorMessage = "清掃記録の取得中にサーバーエラーが発生しました";
    let statusCode = 500;

    if (error instanceof Error) {
      if (error.message === "SESSION_NOT_FOUND") {
        errorMessage = "認証されていません";
        statusCode = 401;
      } else if (error.message === "DATABASE_ERROR_FIND_USER_BY_EMAIL") {
        errorMessage = "ユーザーデータが見つかりません";
        statusCode = 404;
      } else if (error.message === "DATABASE_ERROR_FETCHING_CLEANING_RECORDS") {
        errorMessage = "清掃記録の取得中にデータベースエラーが発生しました";
        // statusCode remains 500
      }
    }
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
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
