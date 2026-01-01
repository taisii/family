import { NextResponse } from "next/server";
// import { seedDatabase } from "@/lib/seed";

export async function GET() {
  try {
    // 本番ではシード処理が実行される
    // await seedDatabase();

    // デプロイ時は実行せずにメッセージだけ返す
    return NextResponse.json({
      success: true,
      message:
        "モックモード: Vercel Edge Config設定後に実際のシード処理が実行されます",
    });
  } catch (error) {
    console.error("Error in seed API:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to seed database",
        error: String(error),
      },
      { status: 500 },
    );
  }
}
