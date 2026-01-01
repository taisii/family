import { NextResponse } from "next/server";
import {
  DatabaseError,
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
} from "@/service/user"; // 修正したserviceからインポート

export async function GET() {
  try {
    // この関数がセッション情報とDB情報をマージして返す
    // AuthenticatedUser にはデフォルトで id, role, googleId, name, email が含まれる
    const clientSafeUserData = await getCurrentAuthenticatedUser({
      // ここで追加でDBから取得したいフィールドを指定可能
      // 例: createdAt: true, // もしUserモデルのcreatedAtを返したい場合
    });

    return NextResponse.json(clientSafeUserData);
  } catch (error: unknown) {
    console.error("Error in GET /api/user:", error);
    if (error instanceof SessionNotFoundError) {
      return NextResponse.json(
        { error: "Unauthorized: Session not found" },
        { status: 401 },
      );
    }
    if (error instanceof UserNotFoundError) {
      return NextResponse.json(
        { error: "User not found in database" },
        { status: 404 },
      );
    }
    if (error instanceof DatabaseError) {
      return NextResponse.json(
        { error: `Database error: ${error.message}` },
        { status: 500 },
      );
    }
    // service/user.ts の getCurrentAuthenticatedUser 内で発生する可能性のある汎用エラー
    if (
      error instanceof Error &&
      error.message.startsWith("Incomplete user data")
    ) {
      return NextResponse.json(
        { error: "Incomplete user data from database" },
        { status: 500 },
      );
    }
    return NextResponse.json(
      { error: "Internal server error while fetching user data" },
      { status: 500 },
    );
  }
}
