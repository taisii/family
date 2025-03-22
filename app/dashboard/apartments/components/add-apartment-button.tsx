"use client";

import { useState, useCallback } from "react";
import { Apartment, Client } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { PlusCircle, Loader2 } from "lucide-react";
import { ApartmentForm } from "./apartment-form";

type ApartmentWithClient = Apartment & { client: Client };

type AddApartmentButtonProps = {
  clients: Client[];
};

export function AddApartmentButton({ clients }: AddApartmentButtonProps) {
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);
  const [selectedApartment, setSelectedApartment] =
    useState<ApartmentWithClient | null>(null);

  const handleAddClick = () => {
    if (isFormSubmitting || isAddFormOpen) return;
    setIsAddFormOpen(true);
    setSelectedApartment(null);
  };

  const handleCloseForm = useCallback(() => {
    setIsAddFormOpen(false);
    setSelectedApartment(null);
    setIsFormSubmitting(false);
  }, []);

  return (
    <>
      <Button
        onClick={handleAddClick}
        disabled={isAddFormOpen || isFormSubmitting}
      >
        {isFormSubmitting ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <PlusCircle className="mr-2 h-4 w-4" />
        )}
        アパートを追加
      </Button>

      {isAddFormOpen && (
        <ApartmentForm
          isOpen={isAddFormOpen}
          onClose={handleCloseForm}
          clients={clients}
          apartment={selectedApartment}
          onSubmitting={setIsFormSubmitting}
        />
      )}
    </>
  );
}
