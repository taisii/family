"use client";

import { useState } from "react";
import { Apartment, Client } from "@prisma/client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
import { ApartmentForm } from "./apartment-form";
import { DeleteApartmentDialog } from "./delete-apartment-dialog";

type ApartmentWithClient = Apartment & { client: Client };

type ApartmentListProps = {
  apartments: (Apartment & { client: Client })[];
  clients: Client[];
};

export function ApartmentList({ apartments, clients }: ApartmentListProps) {
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [selectedApartment, setSelectedApartment] =
    useState<ApartmentWithClient | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [apartmentToDelete, setApartmentToDelete] = useState<Apartment | null>(
    null
  );

  const handleAddClick = () => {
    setIsAddFormOpen(true);
    setSelectedApartment(null);
  };

  const handleEditClick = (apartment: ApartmentWithClient) => {
    setSelectedApartment(apartment);
    setIsAddFormOpen(true);
  };

  const handleDeleteClick = (apartment: Apartment) => {
    setApartmentToDelete(apartment);
    setIsDeleteDialogOpen(true);
  };

  const handleCloseForm = () => {
    setIsAddFormOpen(false);
    setSelectedApartment(null);
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button onClick={handleAddClick}>
          <PlusCircle className="mr-2 h-4 w-4" /> アパートを追加
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>アパート名</TableHead>
            <TableHead>クライアント</TableHead>
            <TableHead>作成日</TableHead>
            <TableHead>更新日</TableHead>
            <TableHead className="text-right">アクション</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {apartments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center h-24">
                アパートがありません
              </TableCell>
            </TableRow>
          ) : (
            apartments.map((apartment) => (
              <TableRow key={apartment.id}>
                <TableCell>{apartment.id}</TableCell>
                <TableCell>{apartment.name}</TableCell>
                <TableCell>{apartment.client.name}</TableCell>
                <TableCell>
                  {new Date(apartment.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  {new Date(apartment.updatedAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEditClick(apartment)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteClick(apartment)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {isAddFormOpen && (
        <ApartmentForm
          isOpen={isAddFormOpen}
          onClose={handleCloseForm}
          clients={clients}
          apartment={selectedApartment}
        />
      )}

      {isDeleteDialogOpen && apartmentToDelete && (
        <DeleteApartmentDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          apartment={apartmentToDelete}
        />
      )}
    </div>
  );
}
