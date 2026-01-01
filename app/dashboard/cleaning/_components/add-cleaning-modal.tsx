"use client";

import type { Apartment, Client } from "@prisma/client";
import { CleaningForm, type CleaningRecordWithDetails } from "./cleaning-form";

type AddCleaningModalProps = {
  isOpen: boolean;
  onClose: () => void;
  apartments: Apartment[];
  clients: Client[];
  currentMonthCleaningRecords: CleaningRecordWithDetails[];
};

export function AddCleaningModal({
  isOpen,
  onClose,
  apartments,
  clients,
  currentMonthCleaningRecords,
}: AddCleaningModalProps) {
  return (
    <CleaningForm
      isOpen={isOpen}
      onClose={onClose}
      record={null}
      apartments={apartments}
      clients={clients}
      currentMonthCleaningRecords={currentMonthCleaningRecords}
    />
  );
}
