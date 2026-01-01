"use client";

import type { Apartment, Client } from "@prisma/client";
import { Building, Pencil, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { useUserRole } from "@/app/hooks/useUserRole";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApartmentForm } from "./apartment-form";
import { DeleteApartmentDialog } from "./delete-apartment-dialog";

type ApartmentWithClient = Apartment & { client: Client };

type ApartmentListProps = {
  apartments: (Apartment & { client: Client })[];
  clients: Client[];
};

// テーブル内で使う簡易版のEmptyState
const TableEmptyState = () => (
  <TableRow>
    <TableCell colSpan={7} className="text-center h-24 py-8">
      <div className="flex flex-col items-center justify-center">
        <Building className="h-8 w-8 text-muted-foreground mb-2" />
        <p className="text-muted-foreground">アパートがありません</p>
        <p className="text-sm text-muted-foreground">
          「新規登録」ボタンからアパートを登録してください。
        </p>
      </div>
    </TableCell>
  </TableRow>
);

export function ApartmentList({ apartments, clients }: ApartmentListProps) {
  const { isAdmin } = useUserRole();
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [selectedApartment, setSelectedApartment] =
    useState<ApartmentWithClient | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [apartmentToDelete, setApartmentToDelete] = useState<Apartment | null>(
    null,
  );

  const handleEditClick = (apartment: ApartmentWithClient) => {
    if (isAddFormOpen) return;
    setSelectedApartment(apartment);
    setIsAddFormOpen(true);
  };

  const handleDeleteClick = (apartment: Apartment) => {
    if (isDeleteDialogOpen) return;
    setApartmentToDelete(apartment);
    setIsDeleteDialogOpen(true);
  };

  const handleCloseForm = useCallback(() => {
    setIsAddFormOpen(false);
    setSelectedApartment(null);
  }, []);

  return (
    <div className="w-full overflow-hidden">
      <div className="md:hidden mb-4 text-sm text-muted-foreground">
        <p>※ スマホ画面では簡易表示になっています</p>
      </div>
      <div className="w-full overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden md:table-cell">ID</TableHead>
              <TableHead>アパート名</TableHead>
              <TableHead>クライアント</TableHead>
              <TableHead className="hidden md:table-cell">単価</TableHead>
              <TableHead className="hidden md:table-cell">作成日</TableHead>
              <TableHead className="hidden md:table-cell">更新日</TableHead>
              {isAdmin && (
                <TableHead className="text-right">アクション</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {apartments.length === 0 ? (
              <TableEmptyState />
            ) : (
              apartments.map((apartment) => (
                <TableRow key={apartment.id}>
                  <TableCell className="hidden md:table-cell">
                    {apartment.id}
                  </TableCell>
                  <TableCell className="font-medium">
                    {apartment.name}
                  </TableCell>
                  <TableCell>{apartment.client.name}</TableCell>
                  <TableCell className="hidden md:table-cell">
                    {apartment.unitPrice.toLocaleString()}円
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {new Date(apartment.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {new Date(apartment.updatedAt).toLocaleDateString()}
                  </TableCell>
                  {isAdmin && (
                    <TableCell className="text-right whitespace-nowrap">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditClick(apartment)}
                          disabled={isAddFormOpen}
                          className="h-8 w-8"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteClick(apartment)}
                          disabled={isDeleteDialogOpen}
                          className="h-8 w-8"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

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
