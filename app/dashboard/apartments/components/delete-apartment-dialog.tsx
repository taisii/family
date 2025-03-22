"use client";

import { useState } from "react";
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
import { Loader2 } from "lucide-react";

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
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await deleteApartment(apartment.id);
      toast.success("アパートを削除しました");
      onClose();
    } catch (error) {
      console.error("Error deleting apartment:", error);
      toast.error("エラーが発生しました");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !isDeleting && !open && onClose()}
    >
      <DialogContent className="sm:max-w-[425px] max-w-[95vw] p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>アパートの削除</DialogTitle>
          <DialogDescription>
            「{apartment.name}」を削除しますか？この操作は元に戻せません。
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col sm:flex-row gap-3 pt-4 sm:gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
            className="w-full sm:w-auto order-2 sm:order-1"
          >
            キャンセル
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
            className="w-full sm:w-auto order-1 sm:order-2"
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                削除中...
              </>
            ) : (
              "削除"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
