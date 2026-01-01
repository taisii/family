import { zodResolver } from "@hookform/resolvers/zod";
import type { BillingInfo, StandardItem } from "@prisma/client";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import useSWR, { mutate as globalMutateSWR } from "swr";
import { z } from "zod";
import {
  fetchBillingInfos,
  fetchStandardItems,
  fetchUnbilledCleaningRecords,
} from "@/lib/fetchers";
import type { CleaningRecordWithApartment } from "../_components/cleaning-records-table";
import { createInvoice } from "../actions";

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
const invoiceFormSchema = z.object({
  clientId: z.string().min(1, "クライアントを選択してください"),
  billingMonth: z.string().min(1, "請求月を選択してください"),
  issueDate: z.string().min(1, "発行日を入力してください"),
  memo: z.string().optional(),
  billingInfoId: z.string().optional(),
  cleaningRecordIds: z
    .array(z.string())
    .min(1, "少なくとも1つの清掃記録を選択してください"),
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

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

/**
 * 請求書作成フォームのロジックを管理するカスタムフック
 */
export function useInvoiceCreation() {
  const router = useRouter();
  const [cleaningRecords, setCleaningRecords] = useState<
    CleaningRecordWithApartment[]
  >([]);
  const [selectedRecords, setSelectedRecords] = useState<string[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedStandardItems, setSelectedStandardItems] = useState<
    SelectedStandardItem[]
  >([]);

  // SWRで請求元情報を取得
  const { data: billingInfos, error: billingInfosError } = useSWR<
    BillingInfo[]
  >(BILLING_INFOS_KEY, fetchBillingInfos);

  // SWRで標準項目を取得
  const { data: standardItems, error: standardItemsError } = useSWR<
    StandardItem[]
  >(STANDARD_ITEMS_KEY, fetchStandardItems);

  // 前月をデフォルト値として設定
  const prevMonth = dayjs().subtract(1, "month").format("YYYYMM");

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      billingMonth: prevMonth,
      issueDate: dayjs().format("YYYY-MM-DD"),
      cleaningRecordIds: [],
      standardItems: [],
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
      setTotalAmount(cleaningTotal + standardItemsTotal);
    },
    [],
  );

  // 請求元情報のデフォルト値を設定
  useEffect(() => {
    if (billingInfos) {
      const defaultBillingInfo = billingInfos.find((info) => info.isDefault);
      if (defaultBillingInfo) {
        form.setValue("billingInfoId", defaultBillingInfo.id.toString());
      }
    }
  }, [billingInfos, form]);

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

  // クライアント選択時に該当する未請求清掃記録を取得
  const selectedClientId = form.watch("clientId");
  const selectedBillingMonth = form.watch("billingMonth");

  const unbilledRecordsKey =
    selectedClientId && selectedBillingMonth
      ? `/api/unbilled-records/${selectedClientId}/${selectedBillingMonth}`
      : null;

  const {
    data: fetchedUnbilledRecords,
    error: unbilledRecordsError,
    isLoading: isLoadingUnbilledRecords,
  } = useSWR<CleaningRecordWithApartment[]>(
    unbilledRecordsKey,
    fetchUnbilledCleaningRecords,
  );

  useEffect(() => {
    if (fetchedUnbilledRecords) {
      setCleaningRecords(fetchedUnbilledRecords);
      const recordIds = fetchedUnbilledRecords.map((r) => r.id.toString());
      setSelectedRecords(recordIds);
      form.setValue("cleaningRecordIds", recordIds);
      calculateTotal(fetchedUnbilledRecords, recordIds, selectedStandardItems);
    } else if (!isLoadingUnbilledRecords && unbilledRecordsKey) {
      setCleaningRecords([]);
      setSelectedRecords([]);
      form.setValue("cleaningRecordIds", []);
      calculateTotal([], [], selectedStandardItems);
    }
  }, [
    fetchedUnbilledRecords,
    form,
    selectedStandardItems,
    isLoadingUnbilledRecords,
    unbilledRecordsKey,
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
    const nextValue =
      field === "description"
        ? String(value)
        : typeof value === "string"
          ? parseFloat(value) || 0
          : value;
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: nextValue,
    };
    setSelectedStandardItems(updatedItems);
    form.setValue("standardItems", updatedItems);
    calculateTotal(cleaningRecords, selectedRecords, updatedItems);
  };

  // フォーム送信処理
  const onSubmit = async (values: InvoiceFormValues) => {
    if (
      selectedRecords.length === 0 &&
      (!selectedStandardItems || selectedStandardItems.length === 0)
    ) {
      toast.error("請求対象の清掃記録または標準項目を選択してください");
      return;
    }
    setIsSubmitting(true);
    try {
      const cleaningRecordIds = values.cleaningRecordIds.map((id) =>
        parseInt(id, 10),
      );
      const result = await createInvoice({
        clientId: parseInt(values.clientId, 10),
        billingMonth: values.billingMonth,
        issueDate: new Date(values.issueDate),
        memo: values.memo || null,
        cleaningRecordIds: cleaningRecordIds,
        totalAmount: totalAmount,
        billingInfoId: values.billingInfoId
          ? parseInt(values.billingInfoId, 10)
          : undefined,
        standardItems: values.standardItems || [],
      });
      if (!result.success) {
        toast.error(
          result.error.message || "請求書の作成に失敗しました",
        );
        return;
      }
      toast.success("請求書を作成しました");
      await globalMutateSWR("/api/invoices"); // 請求書一覧のSWRキャッシュを再検証
      router.push("/dashboard/invoice");
    } catch (error) {
      console.error("Error creating invoice:", error);
      toast.error("請求書の作成中にエラーが発生しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    form,
    isLoading: isLoadingUnbilledRecords || isSubmitting,
    cleaningRecords,
    selectedRecords,
    totalAmount,
    billingInfos: billingInfos ?? [],
    standardItems: standardItems ?? [],
    selectedStandardItems,
    handleRecordSelection,
    addStandardItem,
    removeStandardItem,
    updateStandardItem,
    onSubmit,
  };
}
