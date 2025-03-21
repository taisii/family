import { PrismaClient } from "@prisma/client";

// PrismaClientのインスタンスをグローバルに保持するための型定義
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

// Prismaクライアントのオプション設定
const prismaClientSingleton = () => {
  return new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });
};

// 開発環境では毎回新しいPrismaClientを作成しないように、
// グローバル変数にキャッシュする（開発時のホットリロード対策）
export const prisma = global.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;

  // 開発環境でのデバッグ用：接続が確立されていることを確認
  prisma
    .$connect()
    .then(() =>
      console.log("✅ Prisma: Database connection established successfully")
    )
    .catch((e: Error) =>
      console.error("❌ Prisma: Failed to connect to database", e)
    );
}

// アプリケーション終了時に適切に接続を閉じるためのハンドラ
process.on("beforeExit", async () => {
  await prisma.$disconnect();
});

export default prisma;
