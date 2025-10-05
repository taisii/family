import { NextResponse } from "next/server";
import {
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
  DatabaseError,
} from "@/features/user";
import { getAllClients } from "@/features/clients";
import type { Client } from "@prisma/client";

export async function GET() {
  try {
    await getCurrentAuthenticatedUser({ id: true }); // Ensure user is authenticated

    const clients: Client[] = await getAllClients();
    return NextResponse.json(clients);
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
    } else if (error instanceof DatabaseError) {
      errorMessage = `クライアントデータの取得中にデータベースエラーが発生しました: ${error.message}`;
    } else if (
      error instanceof Error &&
      error.message === "データベースからクライアント情報の取得に失敗しました。"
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
