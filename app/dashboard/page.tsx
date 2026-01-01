import dayjs from "dayjs";
import {
  AlertCircle,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock3,
  Receipt,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  formatBillingMonth,
  formatCurrency,
} from "@/app/dashboard/invoice/utils/formatters";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { auth } from "../../auth";
import { OnboardingSection } from "./_components/onboarding-section";
import { QuickActions } from "./_components/quick-actions";

export default async function Dashboard() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // ユーザーIDを取得
  const user = await prisma.user.findUnique({
    where: { googleId: session.user?.email },
    select: { id: true },
  });

  if (!user) {
    redirect("/login");
  }

  const userId = user.id;

  const now = dayjs();
  const startOfMonth = now.startOf("month").toDate();
  const endOfMonth = now.endOf("month").toDate();
  const previousMonthStart = now.subtract(1, "month").startOf("month").toDate();
  const previousMonthEnd = now.subtract(1, "month").endOf("month").toDate();
  const [
    currentMonthCleaningCount,
    unbilledCleaningCount,
    currentMonthCleaningTotal,
    previousMonthUnbilledSummary,
    billingInfoCount,
    recentCleaningRecords,
    recentInvoices,
  ] = await Promise.all([
    prisma.cleaningRecord.count({
      where: {
        userId,
        isCancelled: false,
        cleaningDate: { gte: startOfMonth, lte: endOfMonth },
      },
    }),
    prisma.cleaningRecord.count({
      where: {
        userId,
        isCancelled: false,
        invoiceItems: { none: {} },
        cleaningDate: { gte: previousMonthStart, lte: previousMonthEnd },
      },
    }),
    prisma.cleaningRecord.aggregate({
      where: {
        userId,
        isCancelled: false,
        cleaningDate: { gte: startOfMonth, lte: endOfMonth },
      },
      _sum: { amount: true },
    }),
    prisma.cleaningRecord.aggregate({
      where: {
        userId,
        isCancelled: false,
        invoiceItems: { none: {} },
        cleaningDate: { gte: previousMonthStart, lte: previousMonthEnd },
      },
      _count: { _all: true },
      _sum: { amount: true },
    }),
    prisma.billingInfo.count({
      where: { userId },
    }),
    prisma.cleaningRecord.findMany({
      where: { userId, isCancelled: false },
      select: {
        id: true,
        createdAt: true,
        cleaningDate: true,
        apartment: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.invoice.findMany({
      where: { userId },
      select: {
        id: true,
        createdAt: true,
        billingMonth: true,
        client: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ] as const);

  const currentMonthInvoiceTotalAmount =
    currentMonthCleaningTotal._sum.amount ?? 0;
  const previousMonthUnbilledCount = previousMonthUnbilledSummary._count._all;
  const previousMonthUnbilledTotal =
    previousMonthUnbilledSummary._sum.amount ?? 0;
  const hasBillingInfo = billingInfoCount > 0;

  // 新規ユーザー判定（清掃記録・請求書なし、請求元情報未設定）
  const isNewUser =
    currentMonthCleaningCount === 0 &&
    recentInvoices.length === 0 &&
    !hasBillingInfo;

  const recentActivities = [
    ...recentCleaningRecords.map((record) => ({
      key: `cleaning-${record.id}`,
      type: "cleaning" as const,
      id: record.id,
      title: record.apartment?.name ?? "清掃記録",
      description: "清掃記録を追加",
      createdAt: record.createdAt,
    })),
    ...recentInvoices.map((invoice) => ({
      key: `invoice-${invoice.id}`,
      type: "invoice" as const,
      id: invoice.id,
      title: invoice.client.name,
      description: `${formatBillingMonth(invoice.billingMonth)}の請求書を作成`,
      createdAt: invoice.createdAt,
    })),
  ]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 5);

  const getActivityLink = (activity: (typeof recentActivities)[number]) => {
    switch (activity.type) {
      case "cleaning":
        return `/dashboard/cleaning?status=all&month=this`;
      case "invoice":
        return `/dashboard/invoice/${activity.id}`;
    }
  };

  const formattedDate = now.format("YYYY年M月D日");
  const userName = session.user?.name || "ゲスト";

  if (isNewUser) {
    return (
      <div className="container mx-auto px-4 py-8">
        <OnboardingSection userName={userName} formattedDate={formattedDate} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">こんにちは、{userName}さん</h1>
        <p className="text-sm text-muted-foreground">{formattedDate}</p>
      </div>

      {(previousMonthUnbilledCount > 0 || !hasBillingInfo) && (
        <div className="space-y-3">
          {previousMonthUnbilledCount > 0 && (
            <Card className="border-amber-200 bg-amber-50/60">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                  <div className="space-y-1">
                    <p className="font-medium text-amber-900">
                      前月分の未請求清掃記録があります
                    </p>
                    <p className="text-sm text-amber-900/80">
                      未請求: {previousMonthUnbilledCount}件 / 合計{" "}
                      {formatCurrency(previousMonthUnbilledTotal)}
                    </p>
                    <Button asChild size="sm" className="mt-2">
                      <Link href="/dashboard/invoice/create">請求書を作成</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {!hasBillingInfo && (
            <Card className="border-sky-200 bg-sky-50/60">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-sky-600 shrink-0" />
                  <div className="space-y-1">
                    <p className="font-medium text-sky-900">
                      請求元情報が未設定です
                    </p>
                    <p className="text-sm text-sky-900/80">
                      請求書の発行前に登録してください
                    </p>
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="mt-2"
                    >
                      <Link href="/dashboard/billingInfo">登録する</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <QuickActions />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <Link
          href="/dashboard/cleaning?status=all&month=this"
          className="block"
        >
          <Card className="transition-colors hover:bg-accent/40">
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ClipboardList className="h-5 w-5" />
                  <span>今月の清掃記録</span>
                </div>
                <div className="mt-3 text-2xl font-semibold">
                  {currentMonthCleaningCount.toLocaleString()}件
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>
        <Link
          href="/dashboard/cleaning?status=unbilled&month=previous"
          className="block"
        >
          <Card className="transition-colors hover:bg-accent/40">
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <AlertTriangle className="h-5 w-5" />
                  <span>前月の未請求</span>
                </div>
                <div className="mt-3 text-2xl font-semibold">
                  {unbilledCleaningCount.toLocaleString()}件
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/invoice" className="block">
          <Card className="transition-colors hover:bg-accent/40">
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Receipt className="h-5 w-5" />
                  <span>今月の請求額</span>
                </div>
                <div className="mt-3 text-2xl font-semibold">
                  {formatCurrency(currentMonthInvoiceTotalAmount)}
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="lg:col-span-2">
          <details className="group" open>
            <summary className="flex cursor-pointer list-none items-center justify-between px-6 py-4">
              <div className="flex items-center gap-2 text-base font-semibold">
                <Clock3 className="h-4 w-4 text-muted-foreground" />
                最近の活動
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-6 pb-4 space-y-3">
              {recentActivities.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  最近の活動はまだありません
                </p>
              ) : (
                recentActivities.map((activity) => (
                  <Link
                    key={activity.key}
                    href={getActivityLink(activity)}
                    className="flex items-start gap-3 rounded-md p-2 -m-2 transition-colors hover:bg-accent/40"
                  >
                    <div className="mt-1 h-2 w-2 rounded-full bg-primary/70" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {activity.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {dayjs(activity.createdAt).format("YYYY/M/D HH:mm")}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </details>
        </Card>
      </div>
    </div>
  );
}
