import dayjs from "dayjs";
import { type NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  DatabaseError,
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
    // 認証はAPIルートのミドルウェアや上位の処理で行われることを期待するか、
    // ここでも getCurrentAuthenticatedUser を呼び出す。
    // 今回は他のAPIルートに合わせて認証チェックを入れる。
    // 修正点1: ユーザーIDを取得
    const currentUser = await getCurrentAuthenticatedUser({ id: true });

    const clientId = parseInt(clientIdString, 10);
    const billingMonth = billingMonthString;

    if (Number.isNaN(clientId) || !/^\d{6}$/.test(billingMonth)) {
      return NextResponse.json(
        { error: "Invalid client ID or billing month format" },
        { status: 400 },
      );
    }

    const year = parseInt(billingMonth.substring(0, 4), 10);
    const month = parseInt(billingMonth.substring(4, 6), 10) - 1; // JavaScriptの月は0-11

    // 月の初日と末日を正確に取得
    const targetDate = dayjs(new Date(year, month, 15));
    const startDate = targetDate.startOf("month").toDate();
    const endDate = targetDate.endOf("month").toDate();

    const records = await prisma.cleaningRecord.findMany({
      where: {
        clientId,
        // 修正点2: userId 条件を追加 (実際のカラム名は Prisma スキーマに従います)
        userId: currentUser.id,
        cleaningDate: {
          gte: startDate,
          lte: endDate,
        },
        isCancelled: false,
        invoiceItems: {
          none: {}, // 請求書アイテムに関連づけられていない
        },
      },
      include: {
        apartment: true, // Apartmentオブジェクト全体を含める
      },
      orderBy: {
        cleaningDate: "asc",
      },
    });

    return NextResponse.json(records);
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
    } else if (error instanceof DatabaseError) {
      errorMessage = `データベースエラー: ${error.message}`;
    }
    return NextResponse.json({ error: errorMessage }, { status: statusCode });
  }
}
