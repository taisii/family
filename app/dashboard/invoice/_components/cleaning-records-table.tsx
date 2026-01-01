import type { Apartment, CleaningRecord } from "@prisma/client";
import dayjs from "dayjs";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// 拡張された清掃記録の型
export type CleaningRecordWithApartment = CleaningRecord & {
  apartment: Apartment;
};

interface CleaningRecordsTableProps {
  records: CleaningRecordWithApartment[];
  selectedRecords: string[];
  totalAmount: number;
  isLoading: boolean;
  onRecordSelection: (recordId: string, checked: boolean) => void;
}

/**
 * 清掃記録テーブルコンポーネント
 * 請求対象の清掃記録を表示し、選択できるようにする
 */
export function CleaningRecordsTable({
  records,
  selectedRecords,
  totalAmount,
  isLoading,
  onRecordSelection,
}: CleaningRecordsTableProps) {
  if (records.length === 0) {
    return (
      <p className="text-muted-foreground">
        クライアントと請求月を選択すると、未請求の清掃記録が表示されます。
      </p>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[60px]">選択</TableHead>
              <TableHead>日付</TableHead>
              <TableHead>アパート</TableHead>
              <TableHead className="text-right">金額</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((record) => (
              <TableRow key={record.id}>
                <TableCell className="py-3">
                  <Checkbox
                    checked={selectedRecords.includes(record.id.toString())}
                    onCheckedChange={(checked) =>
                      onRecordSelection(record.id.toString(), checked === true)
                    }
                    disabled={isLoading}
                  />
                </TableCell>
                <TableCell>
                  {dayjs(record.cleaningDate).format("YYYY/MM/DD")}
                </TableCell>
                <TableCell>{record.apartment?.name}</TableCell>
                <TableCell className="text-right">
                  {record.amount.toLocaleString()}円
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={3} className="text-right font-bold">
                合計金額:
              </TableCell>
              <TableCell className="text-right font-bold">
                {totalAmount.toLocaleString()}円
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </CardContent>
    </Card>
  );
}
