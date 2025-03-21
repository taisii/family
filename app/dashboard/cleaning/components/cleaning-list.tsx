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
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
import { CleaningForm } from "./cleaning-form";
import { DeleteCleaningDialog } from "./delete-cleaning-dialog";

type CleaningRecordWithDetails = CleaningRecord & {
  apartment?: Apartment | null;
  client?: Client | null;
};

type CleaningListProps = {
  cleaningRecords: CleaningRecordWithDetails[];
  apartments: Apartment[];
  clients: Client[];
};

export function CleaningList({
  cleaningRecords,
  apartments,
  clients,
}: CleaningListProps) {
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] =
    useState<CleaningRecordWithDetails | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState<CleaningRecord | null>(
    null
  );

  const handleAddClick = () => {
    setIsAddFormOpen(true);
    setSelectedRecord(null);
  };

  const handleEditClick = (record: CleaningRecordWithDetails) => {
    setSelectedRecord(record);
    setIsAddFormOpen(true);
  };

  const handleDeleteClick = (record: CleaningRecord) => {
    setRecordToDelete(record);
    setIsDeleteDialogOpen(true);
  };

  const handleCloseForm = () => {
    setIsAddFormOpen(false);
    setSelectedRecord(null);
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button onClick={handleAddClick}>
          <PlusCircle className="mr-2 h-4 w-4" /> 清掃記録を追加
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>日付</TableHead>
            <TableHead>アパート</TableHead>
            <TableHead>クライアント</TableHead>
            <TableHead>作成日</TableHead>
            <TableHead className="text-right">アクション</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cleaningRecords.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center h-24">
                清掃記録がありません
              </TableCell>
            </TableRow>
          ) : (
            cleaningRecords.map((record) => (
              <TableRow key={record.id}>
                <TableCell>{record.id}</TableCell>
                <TableCell>
                  {dayjs(record.cleaningDate).format("YYYY/MM/DD")}
                </TableCell>
                <TableCell>{record.apartment?.name || "-"}</TableCell>
                <TableCell>{record.client?.name || "-"}</TableCell>
                <TableCell>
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

      {isAddFormOpen && (
        <CleaningForm
          isOpen={isAddFormOpen}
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
