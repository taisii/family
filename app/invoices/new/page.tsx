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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { FileIcon } from "lucide-react";

// モックデータ（本番ではVercel KVから取得）
const mockApartments = [
  { id: "1", name: "サンシャインアパート" },
  { id: "2", name: "グリーンヒルズ" },
  { id: "3", name: "ブルーオーシャン" },
];

const mockCleaningRecords = [
  {
    id: "1",
    apartmentId: "1",
    date: new Date("2023-05-15"),
    unitPrice: 5000,
    quantity: 1,
    amount: 5000,
    status: "active",
  },
  {
    id: "2",
    apartmentId: "1",
    date: new Date("2023-05-22"),
    unitPrice: 5000,
    quantity: 1,
    amount: 5000,
    status: "active",
  },
];

// 請求対象月のモックデータ
const mockMonths = [
  { value: "2023-05", label: "2023年5月" },
  { value: "2023-04", label: "2023年4月" },
  { value: "2023-03", label: "2023年3月" },
];

export default async function NewInvoicePage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // 選択中のアパートと月のモック
  const selectedApartment = mockApartments[0];
  const selectedMonth = mockMonths[0];
  const totalAmount = mockCleaningRecords.reduce(
    (sum, record) => sum + record.amount,
    0
  );

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-8">請求書作成</h1>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>請求書情報</CardTitle>
          <CardDescription>
            請求書を作成するアパートと月を選択してください
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium mb-1 block">
                アパート *
              </label>
              <Select>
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

            <div>
              <label className="text-sm font-medium mb-1 block">
                請求対象月 *
              </label>
              <Select>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="月を選択してください" />
                </SelectTrigger>
                <SelectContent>
                  {mockMonths.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>請求内容プレビュー</CardTitle>
          <CardDescription>
            {selectedApartment.name}の{selectedMonth.label}分の請求内容
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-white rounded-lg overflow-hidden border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>清掃日</TableHead>
                  <TableHead className="text-right">単価</TableHead>
                  <TableHead className="text-right">数量</TableHead>
                  <TableHead className="text-right">金額</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockCleaningRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>
                      {format(record.date, "yyyy年MM月dd日", { locale: ja })}
                    </TableCell>
                    <TableCell className="text-right">
                      {record.unitPrice.toLocaleString()}円
                    </TableCell>
                    <TableCell className="text-right">
                      {record.quantity}
                    </TableCell>
                    <TableCell className="text-right">
                      {record.amount.toLocaleString()}円
                    </TableCell>
                  </TableRow>
                ))}
                {mockCleaningRecords.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center py-6 text-muted-foreground"
                    >
                      選択した期間の清掃記録がありません
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            <Separator />

            <div className="p-4 flex justify-between items-center font-medium">
              <span>合計金額</span>
              <span className="text-xl">{totalAmount.toLocaleString()}円</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button disabled={mockCleaningRecords.length === 0}>
          <FileIcon className="mr-2 h-4 w-4" />
          PDFを生成
        </Button>
        <Link href="/invoices">
          <Button variant="outline">キャンセル</Button>
        </Link>
      </div>
    </div>
  );
}
