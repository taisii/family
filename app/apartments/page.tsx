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
import { PlusCircle, Pencil } from "lucide-react";
import { getApartments } from "@/lib/db";
import { Apartment } from "@/lib/types";

export default async function ApartmentsPage() {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  // Vercel KVからアパートデータを取得
  const apartments = (await getApartments()) as Apartment[];

  return (
    <div className="container mx-auto py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">アパート一覧</h1>
        <Link href="/apartments/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            新規アパート登録
          </Button>
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>アパート名</TableHead>
              <TableHead>住所</TableHead>
              <TableHead>担当者</TableHead>
              <TableHead className="w-[100px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {apartments.map((apartment) => (
              <TableRow key={apartment.id}>
                <TableCell className="font-medium">{apartment.name}</TableCell>
                <TableCell>{apartment.address}</TableCell>
                <TableCell>{apartment.contactPerson}</TableCell>
                <TableCell>
                  <Link href={`/apartments/${apartment.id}/edit`}>
                    <Button variant="ghost" size="icon">
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
            {apartments.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center py-6 text-muted-foreground"
                >
                  アパートが登録されていません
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
