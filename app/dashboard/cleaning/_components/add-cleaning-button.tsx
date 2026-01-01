"use client";

import type { Apartment, Client } from "@prisma/client";
import { PlusCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AddCleaningModal } from "./add-cleaning-modal";
import type { CleaningRecordWithDetails } from "./cleaning-form";

type AddCleaningButtonProps = {
  apartments: Apartment[];
  clients: Client[];
  currentMonthCleaningRecords: CleaningRecordWithDetails[];
};

export function AddCleaningButton({
  apartments,
  clients,
  currentMonthCleaningRecords,
}: AddCleaningButtonProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  // We don't actually need any operations from the provider here
  // All operations are handled in the form component

  const handleClick = () => {
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    // Note: We don't need to call stopLoading here because:
    // 1. If the form is closed by normal cancellation, no loading has started
    // 2. If the form is closed after successful submission, the loading will be stopped by the triggerRefresh mechanism
    // 3. If there's an error, the form component already handles stopLoading
  };

  return (
    <>
      <Button onClick={handleClick}>
        <PlusCircle className="mr-2 h-4 w-4" /> 清掃記録を追加
      </Button>

      {isFormOpen && (
        <AddCleaningModal
          isOpen={isFormOpen}
          onClose={handleCloseForm}
          apartments={apartments}
          clients={clients}
          currentMonthCleaningRecords={currentMonthCleaningRecords}
        />
      )}
    </>
  );
}
