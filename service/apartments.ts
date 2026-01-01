import type { Apartment } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * すべてのアパート情報を取得します。関連するクライアント情報も含まれます。
 * @returns A promise that resolves to an array of Apartment objects with their clients.
 * @throws Will throw an error "データベースからアパート情報の取得に失敗しました。" if database operations fail.
 */
export async function getAllApartments(): Promise<Apartment[]> {
  try {
    const apartments = await prisma.apartment.findMany({
      include: {
        client: true, // 関連するクライアント情報も取得
      },
      orderBy: {
        name: "asc", // オーダーを名前に変更
      },
    });
    return apartments;
  } catch (error) {
    console.error(`Error fetching all apartments:`, error);
    throw new Error("データベースからアパート情報の取得に失敗しました。");
  }
}
