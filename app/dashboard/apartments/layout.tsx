import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function ApartmentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session || !session.user) {
    redirect("/login");
  }

  // ユーザーのロールを取得
  const user = await prisma.user.findUnique({
    where: { googleId: session.user.email },
    select: { role: true },
  });

  // 管理者でない場合はダッシュボードにリダイレクト
  if (user?.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return <>{children}</>;
}
