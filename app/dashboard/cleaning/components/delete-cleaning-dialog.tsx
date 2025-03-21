"use client";

import { CleaningRecord } from "@prisma/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteCleaningRecord } from "../actions";
import { toast } from "sonner";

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
  const handleDelete = async () => {
    try {
      const result = await deleteCleaningRecord(record.id);
      if (result.success) {
        toast.success("清掃記録を削除しました");
        onClose();
      } else {
        toast.error(result.error || "削除に失敗しました");
      }
    } catch (error) {
      console.error("Error deleting cleaning record:", error);
      toast.error("エラーが発生しました");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>清掃記録の削除</DialogTitle>
          <DialogDescription>
            「ID: {record.id}」を削除しますか？この操作は元に戻せません。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex space-x-2 justify-end">
          <Button variant="outline" onClick={onClose}>
            キャンセル
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            削除
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
