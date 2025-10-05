import { NextResponse } from "next/server";
import {
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
  DatabaseError,
} from "@/features/user";
import { getAllApartments } from "@/features/apartments";
import type { Apartment } from "@prisma/client";

export async function GET() {
  try {
    await getCurrentAuthenticatedUser({ id: true }); // Ensure user is authenticated

    const apartments: Apartment[] = await getAllApartments(); // Use new function
    return NextResponse.json(apartments);
  } catch (error: unknown) {
    console.error("API Route Error fetching apartments:", error);
    let errorMessage = "物件データの取得中にサーバーエラーが発生しました";
    let statusCode = 500;

    if (error instanceof SessionNotFoundError) {
      errorMessage = "認証されていません";
      statusCode = 401;
    } else if (error instanceof UserNotFoundError) {
      errorMessage = "ユーザーデータが見つかりません";
      statusCode = 404;
    } else if (error instanceof DatabaseError) {
      errorMessage = `物件データの取得中にデータベースエラーが発生しました: ${error.message}`;
    } else if (
      error instanceof Error &&
      error.message === "データベースからアパート情報の取得に失敗しました。"
    ) {
      errorMessage = error.message;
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
