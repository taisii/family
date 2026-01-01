"use client";

import type { Apartment, Client } from "@prisma/client";
import { PlusCircle } from "lucide-react";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { ApartmentForm } from "./apartment-form";

type ApartmentWithClient = Apartment & { client: Client };

type AddApartmentButtonProps = {
  clients: Client[];
};

export function AddApartmentButton({ clients }: AddApartmentButtonProps) {
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [selectedApartment, setSelectedApartment] =
    useState<ApartmentWithClient | null>(null);

  const handleAddClick = () => {
    if (isAddFormOpen) return;
    setIsAddFormOpen(true);
    setSelectedApartment(null);
  };

  const handleCloseForm = useCallback(() => {
    setIsAddFormOpen(false);
    setSelectedApartment(null);
  }, []);

  return (
    <>
      <Button onClick={handleAddClick} disabled={isAddFormOpen}>
        <PlusCircle className="mr-2 h-4 w-4" />
        アパートを追加
      </Button>

      {isAddFormOpen && (
        <ApartmentForm
          isOpen={isAddFormOpen}
          onClose={handleCloseForm}
          clients={clients}
          apartment={selectedApartment}
        />
      )}
    </>
  );
}
