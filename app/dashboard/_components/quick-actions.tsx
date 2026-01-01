"use client";

import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AddCleaningModal } from "@/app/dashboard/cleaning/_components/add-cleaning-modal";
import { useCleaningData } from "@/app/dashboard/cleaning/_hooks/useCleaningData";
import { Button } from "@/components/ui/button";

export function QuickActions() {
  const { loading, error, apartments, clients, currentMonthCleaningRecords } =
    useCleaningData();
  const [isOpen, setIsOpen] = useState(false);
  const canOpen =
    !loading && !error && apartments.length > 0 && clients.length > 0;

  const handleOpen = () => {
    if (!canOpen) return;
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <Button
        size="lg"
        className="h-12 w-full"
        onClick={handleOpen}
        disabled={!canOpen}
      >
        <PlusCircle className="h-4 w-4" />
        清掃記録を追加
      </Button>
      <Button asChild size="lg" variant="secondary" className="h-12 w-full">
        <Link href="/dashboard/invoice/create">
          <PlusCircle className="h-4 w-4" />
          請求書を作成
        </Link>
      </Button>

      {isOpen && (
        <AddCleaningModal
          isOpen={isOpen}
          onClose={handleClose}
          apartments={apartments}
          clients={clients}
          currentMonthCleaningRecords={currentMonthCleaningRecords}
        />
      )}
    </div>
  );
}
