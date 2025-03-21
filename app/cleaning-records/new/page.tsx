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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { ja } from "date-fns/locale";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { InfoIcon } from "lucide-react";

// モックデータ（本番ではVercel KVから取得）
const mockApartments = [
  { id: "1", name: "サンシャインアパート", unitPrice: 5000 },
  { id: "2", name: "グリーンヒルズ", unitPrice: 6000 },
  { id: "3", name: "ブルーオーシャン", unitPrice: 7000 },
];

export default async function NewCleaningRecordPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // 例として同月に訪問済みのアパートを示す
  const hasDuplicateVisit = true;

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">新規清掃記録</h1>

      <Card>
        <CardHeader>
          <CardTitle>清掃記録情報</CardTitle>
          <CardDescription>
            清掃したアパートの情報を入力してください
          </CardDescription>
        </CardHeader>
        <CardContent>
          {hasDuplicateVisit && (
            <Alert className="mb-6 bg-amber-50">
              <InfoIcon className="h-4 w-4" />
              <AlertTitle>注意</AlertTitle>
              <AlertDescription>
                選択したアパートは今月すでに別の担当者が訪問済みです。
              </AlertDescription>
            </Alert>
          )}

          <form className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="apartment">アパート *</Label>
              <Select required>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="アパートを選択してください" />
                </SelectTrigger>
                <SelectContent>
                  {mockApartments.map((apartment) => (
                    <SelectItem key={apartment.id} value={apartment.id}>
                      {apartment.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">清掃日 *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    <span>日付を選択してください</span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" locale={ja} />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="unitPrice">単価 (円) *</Label>
              <Input
                id="unitPrice"
                type="number"
                placeholder="例：5000"
                defaultValue="5000"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">数量</Label>
              <Input
                id="quantity"
                type="number"
                placeholder="例：1"
                defaultValue="1"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">金額 (円) *</Label>
              <Input
                id="amount"
                type="number"
                placeholder="例：5000"
                defaultValue="5000"
                required
              />
              <p className="text-sm text-muted-foreground">
                単価 × 数量が自動計算されます
              </p>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit">登録する</Button>
              <Link href="/cleaning-records">
                <Button variant="outline">キャンセル</Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
