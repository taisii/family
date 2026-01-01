"use client";

import type { CleaningRecord } from "@prisma/client";
import { useState } from "react";
import { toast } from "sonner";
import { OperationOverlay } from "@/components/common";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCleaningData } from "../_hooks/useCleaningData";
import { deleteCleaningRecord } from "../actions";

type DeleteCleaningDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  record: CleaningRecord;
};

export function DeleteCleaningDialog({
  isOpen,
  onClose,
  record,
}: DeleteCleaningDialogProps) {
  const { refreshData } = useCleaningData();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const result = await deleteCleaningRecord(record.id);
      if (result.success) {
        toast.success("清掃記録を削除しました");
        await refreshData();
        onClose();
      } else {
        toast.error(result.error.message || "削除に失敗しました");
      }
    } catch (error) {
      console.error("Error deleting cleaning record:", error);
      toast.error("エラーが発生しました");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <OperationOverlay isLoading={isDeleting} message="削除中..." />
        <DialogHeader>
          <DialogTitle>清掃記録の削除</DialogTitle>
          <DialogDescription>
            「ID: {record.id}」を削除しますか？この操作は元に戻せません。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex space-x-2 justify-end">
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            キャンセル
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? "削除中..." : "削除"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
