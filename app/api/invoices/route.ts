import { NextResponse } from "next/server";
import {
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
  DatabaseError,
} from "@/features/user";
import {
  getInvoicesWithDetailsByUserId,
  type InvoiceWithDetails,
} from "@/features/invoice";

export async function GET() {
  try {
    // 1. Get authenticated user data (specifically the ID)
    const currentUser = await getCurrentAuthenticatedUser({ id: true });
    // 2. Fetch invoices with details using the user ID
    const invoices: InvoiceWithDetails[] = await getInvoicesWithDetailsByUserId(
      currentUser.id
    );

    return NextResponse.json(invoices);
  } catch (error: unknown) {
    console.error("API Route Error fetching invoices:", error);
    let errorMessage = "請求書データの取得中にサーバーエラーが発生しました";
    let statusCode = 500;

    if (error instanceof SessionNotFoundError) {
      errorMessage = "認証されていません";
      statusCode = 401;
    } else if (error instanceof UserNotFoundError) {
      errorMessage = "ユーザーデータが見つかりません";
      statusCode = 404;
    } else if (error instanceof DatabaseError) {
      // DatabaseError の場合、元のエラーメッセージを含めることも検討
      errorMessage = `請求書データの取得中にデータベースエラーが発生しました: ${error.message}`;
    } else if (
      error instanceof Error &&
      error.message.startsWith("Incomplete user data")
    ) {
      errorMessage = "不完全なユーザーデータ"; // より具体的なメッセージに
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
