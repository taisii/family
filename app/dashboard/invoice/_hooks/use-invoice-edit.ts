import { zodResolver } from "@hookform/resolvers/zod";
import type { BillingInfo, StandardItem } from "@prisma/client";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import useSWR, { mutate as globalMutate } from "swr";
import { z } from "zod";
import {
  fetchBillingInfos,
  fetchStandardItems,
  fetchUnbilledCleaningRecords,
} from "@/lib/fetchers";
import type { CleaningRecordWithApartment } from "../_components/cleaning-records-table";
import { updateInvoice } from "../actions";
import type { InvoiceWithDetails } from "../types";

// APIキーの定義
const BILLING_INFOS_KEY = "/api/billing-infos";
const STANDARD_ITEMS_KEY = "/api/standard-items";

// 標準項目の選択用インターフェース
interface SelectedStandardItem {
  id: number;
  description: string;
  unitPrice: number;
  amount: number;
}

// フォームのスキーマ定義
const invoiceEditFormSchema = z.object({
  id: z.number(),
  clientId: z.string().min(1, "クライアントを選択してください"),
  billingMonth: z.string().min(1, "請求月を選択してください"),
  issueDate: z.string().min(1, "発行日を入力してください"),
  memo: z.string().optional(),
  billingInfoId: z.string().optional(),
  cleaningRecordIds: z.array(z.string()),
  standardItems: z
    .array(
      z.object({
        id: z.number(),
        description: z.string(),
        unitPrice: z.number().min(0),
        amount: z.number().min(1),
      }),
    )
    .optional(),
});

export type InvoiceEditFormValues = z.infer<typeof invoiceEditFormSchema>;

/**
 * 請求書編集フォームのロジックを管理するカスタムフック
 */
export function useInvoiceEdit(invoice: InvoiceWithDetails) {
  const router = useRouter();
  const [cleaningRecords, setCleaningRecords] = useState<
    CleaningRecordWithApartment[]
  >([]);

  const initialCleaningRecordIds = invoice.invoiceItems
    .filter(
      (item): item is typeof item & { cleaningRecordId: number } =>
        item.cleaningRecordId != null,
    )
    .map((item) => item.cleaningRecordId.toString());

  const initialStandardItems = invoice.invoiceItems
    .filter(
      (item): item is typeof item & { standardItemId: number } =>
        item.standardItemId != null,
    )
    .map((item) => ({
      id: item.standardItemId,
      description: item.description,
      unitPrice: item.unitPrice,
      amount: item.amount,
    }));

  const [selectedRecords, setSelectedRecords] = useState<string[]>(
    initialCleaningRecordIds,
  );
  const [totalAmount, setTotalAmount] = useState(invoice.totalAmount);
  const [isSubmitting, setIsSubmitting] = useState(false); // フォーム送信用のローディング状態

  const [selectedStandardItems, setSelectedStandardItems] =
    useState<SelectedStandardItem[]>(initialStandardItems);

  // SWRで請求元情報を取得
  const { data: billingInfos, error: billingInfosError } = useSWR<
    BillingInfo[]
  >(BILLING_INFOS_KEY, fetchBillingInfos);

  // SWRで標準項目を取得
  const { data: standardItemsSWR, error: standardItemsError } = useSWR<
    StandardItem[]
  >(STANDARD_ITEMS_KEY, fetchStandardItems);

  const form = useForm<InvoiceEditFormValues>({
    resolver: zodResolver(invoiceEditFormSchema),
    defaultValues: {
      id: invoice.id,
      clientId: invoice.clientId.toString(),
      billingMonth: invoice.billingMonth,
      issueDate: dayjs(invoice.issueDate).format("YYYY-MM-DD"),
      memo: invoice.memo || "",
      billingInfoId: invoice.billingInfoId?.toString() || "",
      cleaningRecordIds: initialCleaningRecordIds,
      standardItems: initialStandardItems,
    },
  });

  // 合計金額の計算
  const calculateTotal = useCallback(
    (
      records: CleaningRecordWithApartment[],
      selectedIds: string[],
      currentStandardItems: SelectedStandardItem[] = [],
    ) => {
      const cleaningTotal = records
        .filter((record) => selectedIds.includes(record.id.toString()))
        .reduce((sum, record) => sum + record.amount, 0);
      const standardItemsTotal = currentStandardItems.reduce(
        (sum, item) => sum + item.unitPrice * item.amount,
        0,
      );
      const total = cleaningTotal + standardItemsTotal;
      setTotalAmount(total);
    },
    [],
  );

  // エラーハンドリング
  useEffect(() => {
    if (billingInfosError) {
      toast.error(
        billingInfosError.message || "請求元情報の取得に失敗しました",
      );
    }
    if (standardItemsError) {
      toast.error(standardItemsError.message || "標準項目の取得に失敗しました");
    }
  }, [billingInfosError, standardItemsError]);

  // 編集対象の請求書のクライアントIDと請求月
  const currentClientId = form.watch("clientId") || invoice.clientId.toString();
  const currentBillingMonth =
    form.watch("billingMonth") || invoice.billingMonth;

  const unbilledRecordsKey =
    currentClientId && currentBillingMonth
      ? `/api/unbilled-records/${currentClientId}/${currentBillingMonth}`
      : null;

  const {
    data: fetchedUnbilledRecords,
    error: unbilledRecordsError,
    isLoading: isLoadingUnbilledRecords,
  } = useSWR<CleaningRecordWithApartment[]>(
    unbilledRecordsKey,
    fetchUnbilledCleaningRecords,
    {
      // 編集時は、初期表示で既存の請求書データも考慮するため、
      // SWRのデータとは別に、既存の請求書に含まれる清掃記録もマージする必要がある。
      // このフェッチャーは「その月の未請求」のみを返すため、
      // 既存の請求書に含まれるものは別途 invoice.invoiceItems から取得する。
    },
  );

  useEffect(() => {
    // 既存の請求書に含まれる清掃記録
    const existingRecordsInInvoice = invoice.invoiceItems
      .filter((item) => item.cleaningRecord)
      .map((item) => item.cleaningRecord as CleaningRecordWithApartment); // 型アサーションは残す（cleaningRecordがnullでないことを保証するため）

    let combinedRecords: CleaningRecordWithApartment[] = [
      ...existingRecordsInInvoice,
    ];

    if (fetchedUnbilledRecords) {
      combinedRecords = [...combinedRecords, ...fetchedUnbilledRecords];
    }

    // 重複を除去
    const uniqueRecords = combinedRecords.filter(
      (record, index, self) =>
        index === self.findIndex((r) => r.id === record.id),
    );
    setCleaningRecords(uniqueRecords);

    calculateTotal(uniqueRecords, selectedRecords, selectedStandardItems);
  }, [
    invoice.invoiceItems,
    fetchedUnbilledRecords,
    selectedRecords,
    selectedStandardItems,
    calculateTotal,
  ]);

  useEffect(() => {
    if (unbilledRecordsError) {
      toast.error(
        unbilledRecordsError.message || "未請求記録の取得に失敗しました",
      );
    }
  }, [unbilledRecordsError]);

  // 清掃記録の選択状態変更時
  const handleRecordSelection = (recordId: string, checked: boolean) => {
    const newSelectedRecords = checked
      ? [...selectedRecords, recordId]
      : selectedRecords.filter((id) => id !== recordId);
    setSelectedRecords(newSelectedRecords);
    form.setValue("cleaningRecordIds", newSelectedRecords);
    calculateTotal(cleaningRecords, newSelectedRecords, selectedStandardItems);
  };

  // 標準項目の追加
  const addStandardItem = (standardItem: StandardItem) => {
    const newItem: SelectedStandardItem = {
      id: standardItem.id,
      description: standardItem.description,
      unitPrice: standardItem.defaultPrice,
      amount: 1,
    };
    const updatedItems = [...selectedStandardItems, newItem];
    setSelectedStandardItems(updatedItems);
    form.setValue("standardItems", updatedItems);
    calculateTotal(cleaningRecords, selectedRecords, updatedItems);
  };

  // 標準項目の削除
  const removeStandardItem = (index: number) => {
    const updatedItems = [...selectedStandardItems];
    updatedItems.splice(index, 1);
    setSelectedStandardItems(updatedItems);
    form.setValue("standardItems", updatedItems);
    calculateTotal(cleaningRecords, selectedRecords, updatedItems);
  };

  // 標準項目の更新
  const updateStandardItem = (
    index: number,
    field: keyof SelectedStandardItem,
    value: string | number,
  ) => {
    const updatedItems = [...selectedStandardItems];
    let convertedValue: string | number;
    if (field === "description") {
      convertedValue = String(value);
    } else {
      convertedValue =
        typeof value === "string" ? parseFloat(value) || 0 : value;
    }
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: convertedValue,
    };
    setSelectedStandardItems(updatedItems);
    form.setValue("standardItems", updatedItems);
    calculateTotal(cleaningRecords, selectedRecords, updatedItems);
  };

  // フォーム送信処理
  const onSubmit = async (values: InvoiceEditFormValues) => {
    if (
      values.cleaningRecordIds.length === 0 &&
      (!values.standardItems || values.standardItems.length === 0)
    ) {
      toast.error("清掃記録か標準項目のいずれかを選択してください");
      return;
    }
    setIsSubmitting(true);
    try {
      const updateData = {
        id: values.id,
        clientId: parseInt(values.clientId, 10),
        billingMonth: values.billingMonth,
        issueDate: new Date(values.issueDate),
        memo: values.memo || null,
        cleaningRecordIds: values.cleaningRecordIds.map((id) =>
          parseInt(id, 10),
        ),
        totalAmount,
        billingInfoId: values.billingInfoId
          ? parseInt(values.billingInfoId, 10)
          : undefined,
        standardItems: values.standardItems,
      };
      const result = await updateInvoice(updateData);
      if (result.success) {
        toast.success("請求書を更新しました");
        // 関連するSWRキャッシュを再検証
        await globalMutate(`/api/invoices`); // 請求書一覧
        await globalMutate(`/api/invoices/${values.id}`); // 個別請求書 (もしあれば)
        router.push(`/dashboard/invoice/${values.id}`);
      } else {
        toast.error(`更新に失敗しました: ${result.error.message}`);
      }
    } catch (error) {
      console.error("Error updating invoice:", error);
      toast.error(
        `請求書の更新中にエラーが発生しました: ${(error as Error).message}`,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    form,
    isLoading: isLoadingUnbilledRecords || isSubmitting, // billingInfosSWR.isLoading と standardItemsSWR.isLoading も考慮
    cleaningRecords,
    selectedRecords,
    totalAmount,
    billingInfos: billingInfos ?? [],
    standardItems: standardItemsSWR ?? [],
    selectedStandardItems,
    handleRecordSelection,
    addStandardItem,
    removeStandardItem,
    updateStandardItem,
    onSubmit,
  };
}
