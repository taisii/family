import type {
  Apartment,
  BillingInfo,
  CleaningRecord,
  Client,
  StandardItem,
} from "@prisma/client";
import type { CleaningRecordWithApartment } from "@/app/dashboard/invoice/_components/cleaning-records-table";
import type { InvoiceWithDetails } from "@/app/dashboard/invoice/types";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Fetch error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export const globalFetcher = (url: string) => fetchJson(url);

export const fetchInvoices = (url: string): Promise<InvoiceWithDetails[]> =>
  fetchJson<InvoiceWithDetails[]>(url);

export const fetchClients = (url: string): Promise<Client[]> =>
  fetchJson<Client[]>(url);

export const fetchApartments = (url: string): Promise<Apartment[]> =>
  fetchJson<Apartment[]>(url);

export const fetchCleaningRecords = (url: string): Promise<CleaningRecord[]> =>
  fetchJson<CleaningRecord[]>(url);

export const fetchBillingInfos = (url: string): Promise<BillingInfo[]> =>
  fetchJson<BillingInfo[]>(url);

export const fetchStandardItems = (url: string): Promise<StandardItem[]> =>
  fetchJson<StandardItem[]>(url);

export const fetchUnbilledCleaningRecords = (
  url: string,
): Promise<CleaningRecordWithApartment[]> =>
  fetchJson<CleaningRecordWithApartment[]>(url);
