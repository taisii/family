import { redirect } from "next/navigation";
import { auth } from "../auth";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PlusCircle, Pencil, XCircle } from "lucide-react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getCleaningRecords, getApartments } from "@/lib/db";
import { CleaningRecord, Apartment } from "@/lib/types";

export default async function CleaningRecordsPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // Vercel KVからデータを取得
  const cleaningRecords = (await getCleaningRecords()) as CleaningRecord[];
  const apartments = (await getApartments()) as Apartment[];

  // 清掃記録にアパート名を追加
  const cleaningRecordsWithApartmentName = cleaningRecords.map((record) => {
    const apartment = apartments.find((apt) => apt.id === record.apartmentId);
    return {
      ...record,
      apartmentName: apartment ? apartment.name : "不明なアパート",
      // 日付をDateオブジェクトとして確実に扱う
      date: record.date instanceof Date ? record.date : new Date(record.date),
    };
  });

  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">清掃記録一覧</h1>
        <Link href="/cleaning-records/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            新規清掃記録
          </Button>
        </Link>
      </div>

      <div className="mb-6 flex items-center gap-4">
        <div className="w-[180px]">
          <Select defaultValue="current">
            <SelectTrigger>
              <SelectValue placeholder="期間を選択" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="current">今月</SelectItem>
              <SelectItem value="last">先月</SelectItem>
              <SelectItem value="all">すべて</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="w-[250px]">
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="アパートで絞り込み" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべてのアパート</SelectItem>
              {apartments.map((apartment) => (
                <SelectItem key={apartment.id} value={apartment.id}>
                  {apartment.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>清掃日</TableHead>
              <TableHead>アパート名</TableHead>
              <TableHead className="text-right">単価</TableHead>
              <TableHead className="text-right">金額</TableHead>
              <TableHead>状態</TableHead>
              <TableHead className="w-[100px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cleaningRecordsWithApartmentName.map((record) => (
              <TableRow
                key={record.id}
                className={record.status === "cancelled" ? "opacity-60" : ""}
              >
                <TableCell>
                  {format(record.date, "yyyy年MM月dd日", { locale: ja })}
                </TableCell>
                <TableCell className="font-medium">
                  {record.apartmentName}
                </TableCell>
                <TableCell className="text-right">
                  {record.unitPrice.toLocaleString()}円
                </TableCell>
                <TableCell className="text-right">
                  {record.amount.toLocaleString()}円
                </TableCell>
                <TableCell>
                  {record.status === "active" ? (
                    <Badge variant="default">有効</Badge>
                  ) : (
                    <Badge variant="destructive">取消済</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center">
                    {record.status === "active" && (
                      <>
                        <Link href={`/cleaning-records/${record.id}/edit`}>
                          <Button variant="ghost" size="icon">
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {cleaningRecordsWithApartmentName.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-6 text-muted-foreground"
                >
                  清掃記録が登録されていません
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-6">
        <Link href="/dashboard">
          <Button variant="outline">ダッシュボードに戻る</Button>
        </Link>
      </div>
    </div>
  );
}
