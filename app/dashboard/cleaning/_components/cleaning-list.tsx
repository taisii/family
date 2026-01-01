"use client";

import type { Apartment, CleaningRecord, Client } from "@prisma/client";
import dayjs from "dayjs";
import { Pencil, Trash2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CleaningForm, type CleaningRecordWithDetails } from "./cleaning-form";
import { DeleteCleaningDialog } from "./delete-cleaning-dialog";

type CleaningListProps = {
  cleaningRecords: CleaningRecordWithDetails[];
  currentMonthCleaningRecords: CleaningRecordWithDetails[];
  apartments: Apartment[];
  clients: Client[];
};

export function CleaningList({
  cleaningRecords,
  currentMonthCleaningRecords,
  apartments,
  clients,
}: CleaningListProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedRecord, setSelectedRecord] =
    useState<CleaningRecordWithDetails | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<CleaningRecord | null>(
    null,
  );

  const handleEditClick = (record: CleaningRecordWithDetails) => {
    setSelectedRecord(record);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (record: CleaningRecord) => {
    setRecordToDelete(record);
    setIsDeleteDialogOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setSelectedRecord(null);
  };

  const statusParam = searchParams.get("status");
  const monthParam = searchParams.get("month");
  const isUnbilledPrevious =
    statusParam === "unbilled" && monthParam === "previous";

  const previousMonthStart = dayjs().subtract(1, "month").startOf("month");

  const unbilledPreviousRecords = cleaningRecords.filter((record) => {
    const cleaningDate = dayjs(record.cleaningDate);
    const hasInvoiceItems = (record.invoiceItems?.length ?? 0) > 0;
    const isPreviousMonth = cleaningDate.isSame(previousMonthStart, "month");
    return !record.isCancelled && !hasInvoiceItems && isPreviousMonth;
  });

  const displayRecords = isUnbilledPrevious
    ? unbilledPreviousRecords
    : currentMonthCleaningRecords;

  const handleShowAll = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("status");
    params.delete("month");
    const query = params.toString();
    router.push(`/dashboard/cleaning${query ? `?${query}` : ""}`);
  };

  const handleShowUnbilled = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("status", "unbilled");
    params.set("month", "previous");
    router.push(`/dashboard/cleaning?${params.toString()}`);
  };

  return (
    <div className="overflow-auto">
      <div className="mb-4 space-y-3">
        <div className="inline-flex rounded-lg bg-muted p-1">
          <Button
            type="button"
            variant={isUnbilledPrevious ? "ghost" : "secondary"}
            size="sm"
            onClick={handleShowAll}
            className="rounded-md"
          >
            すべて
          </Button>
          <Button
            type="button"
            variant={isUnbilledPrevious ? "secondary" : "ghost"}
            size="sm"
            onClick={handleShowUnbilled}
            className="rounded-md"
          >
            未請求（前月）
          </Button>
        </div>
        <div>
          <h2 className="text-lg font-semibold">
            {isUnbilledPrevious ? "前月の未請求清掃記録" : "今月の清掃記録"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isUnbilledPrevious
              ? `${dayjs()
                  .subtract(1, "month")
                  .format("YYYY年MM月")}の未請求記録`
              : `${dayjs().format("YYYY年MM月")}の清掃記録`}
          </p>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {/* ID列はモバイルでは非表示 */}
            <TableHead className="hidden md:table-cell">ID</TableHead>
            <TableHead>日付</TableHead>
            <TableHead>アパート</TableHead>
            {/* クライアント列はモバイルでは非表示 */}
            <TableHead className="hidden md:table-cell">クライアント</TableHead>
            <TableHead>金額</TableHead>
            {/* 作成日列はモバイルでは非表示 */}
            <TableHead className="hidden md:table-cell">作成日</TableHead>
            <TableHead className="text-right">アクション</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {displayRecords.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center h-24">
                {isUnbilledPrevious
                  ? "前月の未請求清掃記録がありません"
                  : "今月の清掃記録がありません"}
              </TableCell>
            </TableRow>
          ) : (
            displayRecords.map((record) => (
              <TableRow key={record.id}>
                {/* ID列はモバイルでは非表示 */}
                <TableCell className="hidden md:table-cell">
                  {record.id}
                </TableCell>
                <TableCell>
                  {dayjs(record.cleaningDate).format("YYYY/MM/DD")}
                </TableCell>
                <TableCell>{record.apartment?.name || "-"}</TableCell>
                {/* クライアント列はモバイルでは非表示 */}
                <TableCell className="hidden md:table-cell">
                  {record.client?.name || "-"}
                </TableCell>
                <TableCell>{record.amount.toLocaleString()} 円</TableCell>
                {/* 作成日列はモバイルでは非表示 */}
                <TableCell className="hidden md:table-cell">
                  {dayjs(record.createdAt).format("YYYY/MM/DD")}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEditClick(record)}
                    title="編集"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteClick(record)}
                    title="削除"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {isFormOpen && (
        <CleaningForm
          isOpen={isFormOpen}
          onClose={handleCloseForm}
          record={selectedRecord}
          apartments={apartments}
          clients={clients}
          currentMonthCleaningRecords={currentMonthCleaningRecords}
        />
      )}

      {isDeleteDialogOpen && recordToDelete && (
        <DeleteCleaningDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          record={recordToDelete}
        />
      )}
    </div>
  );
}
