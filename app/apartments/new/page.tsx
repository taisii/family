import { redirect } from "next/navigation";
import { auth } from "../../auth";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default async function NewApartmentPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">新規アパート登録</h1>

      <Card>
        <CardHeader>
          <CardTitle>アパート情報</CardTitle>
          <CardDescription>
            登録するアパートの情報を入力してください
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">アパート名 *</Label>
              <Input
                id="name"
                placeholder="例：サンシャインアパート"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">住所 *</Label>
              <Input
                id="address"
                placeholder="例：東京都新宿区1-2-3"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactPerson">担当者名</Label>
              <Input id="contactPerson" placeholder="例：山田太郎" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactPhone">連絡先電話番号</Label>
              <Input id="contactPhone" placeholder="例：03-1234-5678" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">備考</Label>
              <Textarea
                id="notes"
                placeholder="その他の情報があれば入力してください"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit">登録する</Button>
              <Link href="/apartments">
                <Button variant="outline">キャンセル</Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
