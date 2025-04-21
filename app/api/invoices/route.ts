import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { InvoiceWithDetails } from "@/app/dashboard/invoice/types"; // 型定義をインポート

export async function GET() {
  try {
    const session = await auth();

    if (!session || !session.user || !session.user.email) {
      return NextResponse.json({ error: "認証されていません" }, { status: 401 });
    }

    const googleId = session.user.email;

    // ユーザーを検索
    const user = await prisma.user.findUnique({
      where: { googleId },
    });

    if (!user) {
      console.error(`API Route: 認証済みですが、ユーザーが見つかりません: ${googleId}`);
      return NextResponse.json({ error: "ユーザーデータが見つかりません" }, { status: 404 });
    }

    // ユーザーIDに基づいて請求書を取得
    const invoices = await prisma.invoice.findMany({
      where: {
        userId: user.id,
      },
      include: {
        client: true,
        billingInfo: true,
        invoiceItems: {
          include: {
            cleaningRecord: {
              include: {
                apartment: true,
              },
            },
          },
        },
      },
      orderBy: {
        issueDate: "desc",
      },
    });

    // InvoiceWithDetails型としてキャスト（必要に応じて）
    const typedInvoices = invoices as InvoiceWithDetails[];

    return NextResponse.json(typedInvoices);

  } catch (error) {
    console.error("API Route Error fetching invoices:", error);
    const errorMessage = error instanceof Error ? error.message : "請求書データの取得中にサーバーエラーが発生しました";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

// 必要に応じてOPTIONSメソッドを追加 (CORS対策など)
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*', // 必要に応じてオリジンを制限
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}
