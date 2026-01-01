import { ClipboardList, FileText, Receipt } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type OnboardingSectionProps = {
  userName: string;
  formattedDate: string;
};

const steps = [
  {
    step: 1,
    title: "請求元情報を登録",
    description: "請求書に表示される会社名・住所・口座情報を設定します",
    href: "/dashboard/billingInfo",
    icon: FileText,
    buttonText: "登録する",
  },
  {
    step: 2,
    title: "清掃記録を追加",
    description: "日々の清掃作業を記録して、請求書作成の準備をします",
    href: "/dashboard/cleaning",
    icon: ClipboardList,
    buttonText: "記録する",
  },
  {
    step: 3,
    title: "請求書を作成",
    description: "記録した清掃作業から請求書を自動生成します",
    href: "/dashboard/invoice/create",
    icon: Receipt,
    buttonText: "作成する",
  },
];

export function OnboardingSection({
  userName,
  formattedDate,
}: OnboardingSectionProps) {
  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">ようこそ、{userName}さん</h1>
        <p className="text-sm text-muted-foreground">{formattedDate}</p>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-lg">はじめに</CardTitle>
          <CardDescription>
            3つのステップで請求書作成を始めましょう
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {steps.map(
            ({ step, title, description, href, icon: Icon, buttonText }) => (
              <div
                key={step}
                className="flex items-start gap-4 p-4 rounded-lg bg-background border"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  {step}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <p className="font-medium">{title}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href={href}>{buttonText}</Link>
                </Button>
              </div>
            ),
          )}
        </CardContent>
      </Card>
    </div>
  );
}
