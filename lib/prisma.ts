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

// グローバル変数にキャッシュしてホットリロード時の複数接続を防止
export const prisma = globalThis.prisma ?? prismaClientSingleton();

// 開発環境のみグローバル変数にキャッシュ
if (process.env.NODE_ENV !== "production") {
  globalThis.prisma = prisma;

  // 開発環境でのデバッグ用：接続が確立されていることを確認
  const connectDB = async () => {
    try {
      await prisma.$connect();
      console.log("✅ Prisma: Database connection established successfully");
    } catch (e) {
      console.error("❌ Prisma: Failed to connect to database", e);
    }
  };

  // 接続を試行
  connectDB();
}

export default prisma;
