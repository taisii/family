"use client";

import { useState } from "react";
import { BillingInfo } from "@prisma/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteBillingInfo } from "../actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

type DeleteBillingInfoDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  billingInfo: BillingInfo;
};

/**
 * 請求元情報削除確認ダイアログ
 */
export function DeleteBillingInfoDialog({
  isOpen,
  onClose,
  onConfirm,
  billingInfo,
}: DeleteBillingInfoDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    try {
      setIsDeleting(true);

      // サーバーアクションを呼び出し
      await deleteBillingInfo(billingInfo.id);

      toast.success("請求元情報を削除しました");
      onConfirm(); // 親コンポーネントに成功を通知
    } catch (error) {
      console.error("Failed to delete billing info:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "請求元情報の削除に失敗しました"
      );
      onClose(); // エラー時はダイアログを閉じる
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>請求元情報の削除</DialogTitle>
          <DialogDescription>
            「{billingInfo.name}」を削除します。この操作は元に戻せません。
            {billingInfo.isDefault && (
              <div className="mt-2 text-destructive font-medium">
                注意: これはデフォルトの請求元情報です。
              </div>
            )}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            キャンセル
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                削除中...
              </>
            ) : (
              "削除する"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
