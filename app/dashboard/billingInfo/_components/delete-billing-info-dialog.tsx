"use client";

import type { BillingInfo } from "@prisma/client";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useBillingInfoData } from "../_hooks/useBillingInfoData";
import { deleteBillingInfo } from "../actions";

type DeleteBillingInfoDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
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
  const { refreshData } = useBillingInfoData();

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      // サーバーアクションを呼び出し
      const result = await deleteBillingInfo(billingInfo.id);

      if (result.success) {
        toast.success("請求元情報を削除しました");
        await refreshData(); // SWRキャッシュを再検証
        if (onConfirm) onConfirm(); // 親コンポーネントに成功を通知
        onClose(); // 成功時にダイアログを閉じる
      } else {
        toast.error(
          result.error.message || "請求元情報の削除に失敗しました",
        );
      }
    } catch (error) {
      console.error("Failed to delete billing info:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "請求元情報の削除に失敗しました",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => !open && !isDeleting && onClose()}
    >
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
