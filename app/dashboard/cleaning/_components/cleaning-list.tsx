"use client";

import { useState } from "react";
import dayjs from "dayjs";
import { Apartment, Client, CleaningRecord } from "@prisma/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { CleaningForm } from "./cleaning-form";
import { DeleteCleaningDialog } from "./delete-cleaning-dialog";

type CleaningRecordWithDetails = CleaningRecord & {
  apartment?: Apartment | null;
  client?: Client | null;
};

type CleaningListProps = {
  cleaningRecords: CleaningRecordWithDetails[];
  currentMonthCleaningRecords: CleaningRecordWithDetails[];
  apartments: Apartment[];
  clients: Client[];
};

export function CleaningList({
  currentMonthCleaningRecords,
  apartments,
  clients,
}: CleaningListProps) {
  const [selectedRecord, setSelectedRecord] =
    useState<CleaningRecordWithDetails | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<CleaningRecord | null>(
    null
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

  return (
    <div className="overflow-auto">
      <div className="mb-4">
        <h2 className="text-lg font-semibold">今月の清掃記録</h2>
        <p className="text-sm text-muted-foreground">
          {dayjs().format("YYYY年MM月")}の清掃記録
        </p>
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
          {currentMonthCleaningRecords.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center h-24">
                今月の清掃記録がありません
              </TableCell>
            </TableRow>
          ) : (
            currentMonthCleaningRecords.map((record) => (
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
