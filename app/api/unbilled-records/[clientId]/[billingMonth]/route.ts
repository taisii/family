import { type NextRequest, NextResponse } from "next/server";
import { getUnbilledRecords } from "@/service/unbilledRecords";
import {
  getCurrentAuthenticatedUser,
  SessionNotFoundError,
  UserNotFoundError,
} from "@/service/user";

// CleaningRecordWithApartment のような型が必要な場合はここで定義するか、
// 共通の型ファイルからインポートします。
// ここでは Prisma の CleaningRecord をベースに、必要に応じて apartment を含めることを想定。
// APIのレスポンスとして返す型を明確にする。
// 例:
// export type CleaningRecordWithApartmentFromApi = CleaningRecord & {
//   apartment: { name: string } | null; // 必要なアパート情報のみ
// };

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ clientId: string; billingMonth: string }> },
) {
  const { clientId: clientIdString, billingMonth: billingMonthString } =
    await params;
  try {
    const currentUser = await getCurrentAuthenticatedUser({ id: true });

    const clientId = parseInt(clientIdString, 10);
    const billingMonth = billingMonthString;

    const result = await getUnbilledRecords(
      currentUser.id,
      clientId,
      billingMonth,
    );
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.message },
        { status: result.error.statusCode },
      );
    }

    return NextResponse.json(result.data);
  } catch (error: unknown) {
    console.error("API Route Error fetching unbilled records:", error);
    let errorMessage = "未請求記録の取得中にサーバーエラーが発生しました";
    let statusCode = 500;

    if (error instanceof SessionNotFoundError) {
      errorMessage = "認証されていません";
      statusCode = 401;
    } else if (error instanceof UserNotFoundError) {
      errorMessage = "ユーザーデータが見つかりません";
      statusCode = 404;
    }
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
