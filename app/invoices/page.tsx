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
import { PlusCircle, FileText, Download, Search } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { getInvoices, getApartments } from "@/lib/db";
import { Invoice, Apartment } from "@/lib/types";

export default async function InvoicesPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // Vercel KVからデータを取得
  const invoices = (await getInvoices()) as Invoice[];
  const apartments = (await getApartments()) as Apartment[];

  // 請求書にアパート名を追加
  const invoicesWithApartmentName = invoices.map((invoice) => {
    const apartment = apartments.find((apt) => apt.id === invoice.apartmentId);
    return {
      ...invoice,
      apartmentName: apartment ? apartment.name : "不明なアパート",
      // 日付をDateオブジェクトとして確実に扱う
      issueDate:
        invoice.issueDate instanceof Date
          ? invoice.issueDate
          : new Date(invoice.issueDate),
    };
  });

  // 月のリストを生成（請求書の月から重複なしで取得）
  const months = Array.from(new Set(invoices.map((invoice) => invoice.month)))
    .sort((a, b) => b.localeCompare(a)) // 降順ソート
    .map((month) => ({
      value: month,
      label: format(new Date(month + "-01"), "yyyy年MM月", { locale: ja }),
    }));

  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">請求書管理</h1>
        <Link href="/invoices/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            新規請求書作成
          </Button>
        </Link>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>請求書検索</CardTitle>
          <CardDescription>過去の請求書を検索できます</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="w-full md:w-[250px]">
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="期間を選択" />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                  <SelectItem value="all">すべての期間</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full md:w-[250px]">
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="アパートを選択" />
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

            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="キーワードで検索..."
                  className="pl-8"
                />
              </div>
            </div>

            <Button type="submit" variant="secondary">
              検索
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>請求月</TableHead>
              <TableHead>アパート名</TableHead>
              <TableHead>発行日</TableHead>
              <TableHead className="text-right">金額</TableHead>
              <TableHead>作成者</TableHead>
              <TableHead className="w-[100px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoicesWithApartmentName.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>
                  {format(new Date(invoice.month + "-01"), "yyyy年MM月", {
                    locale: ja,
                  })}
                </TableCell>
                <TableCell className="font-medium">
                  {invoice.apartmentName}
                </TableCell>
                <TableCell>
                  {format(invoice.issueDate, "yyyy年MM月dd日", { locale: ja })}
                </TableCell>
                <TableCell className="text-right">
                  {invoice.totalAmount.toLocaleString()}円
                </TableCell>
                <TableCell>{invoice.creator}</TableCell>
                <TableCell>
                  <div className="flex items-center">
                    <Link href={`/invoices/${invoice.id}`}>
                      <Button variant="ghost" size="icon">
                        <FileText className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href={invoice.pdfUrl || "#"} target="_blank">
                      <Button variant="ghost" size="icon">
                        <Download className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {invoicesWithApartmentName.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-6 text-muted-foreground"
                >
                  請求書が登録されていません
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
