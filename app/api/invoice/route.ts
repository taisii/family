import { NextResponse } from "next/server";
import { auth } from "@/auth";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await auth();

    if (!session) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    // Get invoice ID from query parameters
    const { searchParams } = new URL(request.url);
    const invoiceId = searchParams.get("id");

    if (!invoiceId) {
      // If no specific invoice ID is provided, return list of invoices
      const invoices = await prisma.invoice.findMany({
        include: {
          client: true,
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

      return NextResponse.json({ invoices });
    }

    // Fetch specific invoice by ID
    const invoice = await prisma.invoice.findUnique({
      where: { id: parseInt(invoiceId) },
      include: {
        client: true,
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
    });

    if (!invoice) {
      return NextResponse.json(
        { error: "請求書が見つかりません" },
        { status: 404 }
      );
    }

    return NextResponse.json({ invoice });
  } catch (error) {
    console.error("Error fetching invoice data:", error);
    return NextResponse.json(
      { error: "請求書データの取得中にエラーが発生しました" },
      { status: 500 }
    );
  }
}
