"use client";

import { Apartment } from "@prisma/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteApartment } from "../actions";
import { toast } from "sonner";

type DeleteApartmentDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  apartment: Apartment;
};

export function DeleteApartmentDialog({
  isOpen,
  onClose,
  apartment,
}: DeleteApartmentDialogProps) {
  const handleDelete = async () => {
    try {
      await deleteApartment(apartment.id);
      toast.success("アパートを削除しました");
      onClose();
    } catch (error) {
      console.error("Error deleting apartment:", error);
      toast.error("エラーが発生しました");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>アパートの削除</DialogTitle>
          <DialogDescription>
            「{apartment.name}」を削除しますか？この操作は元に戻せません。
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
