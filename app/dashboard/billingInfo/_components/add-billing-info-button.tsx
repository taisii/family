"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { useBillingInfoOperations } from "./billing-info-operations-provider";
import { BillingInfoForm } from "./billing-info-form";

/**
 * 請求元情報追加ボタンコンポーネント
 */
export function AddBillingInfoButton() {
  const [isOpen, setIsOpen] = useState(false);
  const { triggerRefresh } = useBillingInfoOperations();

  const handleOpen = () => {
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleFormSubmit = () => {
    // データ更新のトリガーを発火
    triggerRefresh();
    handleClose();
  };

  return (
    <>
      <Button onClick={handleOpen}>
        <PlusCircle className="mr-2 h-4 w-4" />
        新規登録
      </Button>

      <BillingInfoForm
        isOpen={isOpen}
        onClose={handleClose}
        onSubmit={handleFormSubmit}
        billingInfo={null}
      />
    </>
  );
}
