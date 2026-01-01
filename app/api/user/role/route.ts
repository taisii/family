import { NextResponse } from "next/server";
import {
  DatabaseError,
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
} from "@/service/user";

export async function GET() {
  try {
    // id と role のみを取得する例
    // getCurrentAuthenticatedUser は AuthenticatedUser 型を返し、
    // id と role は型レベルで保証されています。
    // また、ユーザーが見つからない場合や必須情報がない場合は内部でエラーがスローされます。
    const user = await getCurrentAuthenticatedUser({
      id: true,
      role: true,
      // googleId: true, // AuthenticatedUser には googleId も含まれるが、ここでは明示的にselectしない
    });

    return NextResponse.json({ id: user.id, role: user.role });
  } catch (error: unknown) {
    console.error("Error in GET /api/user/role:", error);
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
      { error: "Internal server error while fetching user role" },
      { status: 500 },
    );
  }
}
