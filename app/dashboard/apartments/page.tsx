import { Suspense } from "react";
import { ApartmentList } from "./components/apartment-list";
import { AddApartmentButton } from "./components/add-apartment-button";
import { getClients } from "@/lib/data/clients";
import { getApartments } from "../../../lib/data/apartments";

export default async function ApartmentsPage() {
  const clients = await getClients();
  const apartments = await getApartments();

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">アパート管理</h1>
        <AddApartmentButton clients={clients} />
      </div>
      <Suspense fallback={<div>Loading...</div>}>
        <ApartmentList apartments={apartments} clients={clients} />
      </Suspense>
    </div>
  );
}
