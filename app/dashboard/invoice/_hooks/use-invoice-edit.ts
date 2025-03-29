import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  getUnbilledCleaningRecords,
  fetchBillingInfosAction,
  fetchStandardItemsAction,
  updateInvoiceAction,
} from "../actions";
import { CleaningRecordWithApartment } from "../_components/cleaning-records-table";
import { BillingInfo, StandardItem } from "@prisma/client";
import { InvoiceWithDetails } from "../types";

// 標準項目の選択用インターフェース
interface SelectedStandardItem {
  id: number;
  description: string;
  unitPrice: number;
  amount: number;
}

// フォームのスキーマ定義
export const invoiceEditFormSchema = z.object({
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
      })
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

  // 請求書から初期データを準備
  const initialCleaningRecordIds = invoice.invoiceItems
    .filter((item) => item.cleaningRecordId)
    .map((item) => item.cleaningRecordId!.toString());

  const initialStandardItems = invoice.invoiceItems
    .filter((item) => item.standardItemId)
    .map((item) => ({
      id: item.standardItemId!,
      description: item.description,
      unitPrice: item.unitPrice,
      amount: item.amount,
    }));

  const [selectedRecords, setSelectedRecords] = useState<string[]>(
    initialCleaningRecordIds
  );
  const [totalAmount, setTotalAmount] = useState(invoice.totalAmount);
  const [isLoading, setIsLoading] = useState(false);
  const [billingInfos, setBillingInfos] = useState<BillingInfo[]>([]);
  const [standardItems, setStandardItems] = useState<StandardItem[]>([]);
  const [selectedStandardItems, setSelectedStandardItems] =
    useState<SelectedStandardItem[]>(initialStandardItems);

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

  // コンポーネントマウント時に請求元情報と標準項目を取得
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // 請求元情報を取得
        const billingInfoResult = await fetchBillingInfosAction();
        if (billingInfoResult.success && billingInfoResult.data) {
          setBillingInfos(billingInfoResult.data);
        }

        // 標準項目を取得
        const standardItemsResult = await fetchStandardItemsAction();
        if (standardItemsResult.success && standardItemsResult.data) {
          setStandardItems(standardItemsResult.data);
        }

        // 現在の請求書に関連する清掃記録とその他の未請求記録を取得
        const clientId = invoice.clientId;
        const billingMonth = invoice.billingMonth;

        // 既存の請求書に含まれる清掃記録を取得
        const existingRecords = invoice.invoiceItems
          .filter((item) => item.cleaningRecord)
          .map((item) => item.cleaningRecord!) as CleaningRecordWithApartment[];

        // その月の未請求の清掃記録を取得
        const unbilledRecords = (await getUnbilledCleaningRecords(
          clientId,
          billingMonth
        )) as CleaningRecordWithApartment[];

        // 両方を結合して重複を除去
        const allRecords = [...existingRecords, ...unbilledRecords];
        const uniqueRecords = allRecords.filter(
          (record, index, self) =>
            index === self.findIndex((r) => r.id === record.id)
        );

        setCleaningRecords(uniqueRecords);

        // 合計金額を計算
        calculateTotal(
          uniqueRecords,
          initialCleaningRecordIds,
          initialStandardItems
        );
      } catch (error) {
        console.error("Error fetching initial data:", error);
        toast.error("初期データの取得中にエラーが発生しました");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
    // invoice だけを依存配列に入れる
  }, [invoice]);

  // 請求月変更時にも記録を再取得
  const onBillingMonthChange = async (month: string) => {
    const clientId = parseInt(form.getValues().clientId);
    if (!clientId) return;

    try {
      setIsLoading(true);

      // 既存の請求書に含まれる清掃記録を取得
      const existingRecords = invoice.invoiceItems
        .filter((item) => item.cleaningRecord)
        .map((item) => item.cleaningRecord!) as CleaningRecordWithApartment[];

      // 新しい月の未請求の清掃記録を取得
      const unbilledRecords = (await getUnbilledCleaningRecords(
        clientId,
        month
      )) as CleaningRecordWithApartment[];

      // 両方を結合して重複を除去
      const allRecords = [...existingRecords, ...unbilledRecords];
      const uniqueRecords = allRecords.filter(
        (record, index, self) =>
          index === self.findIndex((r) => r.id === record.id)
      );

      setCleaningRecords(uniqueRecords);

      // 選択状態を維持（既存の選択を保持）
      calculateTotal(uniqueRecords, selectedRecords, selectedStandardItems);
    } catch (error) {
      console.error("Error fetching unbilled records:", error);
      toast.error("清掃記録の取得中にエラーが発生しました");
    } finally {
      setIsLoading(false);
    }
  };

  // 清掃記録の選択状態変更時
  const handleRecordSelection = (recordId: string, checked: boolean) => {
    let newSelectedRecords;

    if (checked) {
      newSelectedRecords = [...selectedRecords, recordId];
    } else {
      newSelectedRecords = selectedRecords.filter((id) => id !== recordId);
    }

    setSelectedRecords(newSelectedRecords);
    form.setValue("cleaningRecordIds", newSelectedRecords);

    // 合計金額を再計算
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

    // 合計金額を再計算
    calculateTotal(cleaningRecords, selectedRecords, updatedItems);
  };

  // 標準項目の削除
  const removeStandardItem = (index: number) => {
    const updatedItems = [...selectedStandardItems];
    updatedItems.splice(index, 1);
    setSelectedStandardItems(updatedItems);
    form.setValue("standardItems", updatedItems);

    // 合計金額を再計算
    calculateTotal(cleaningRecords, selectedRecords, updatedItems);
  };

  // 標準項目の更新
  const updateStandardItem = (
    index: number,
    field: keyof SelectedStandardItem,
    value: string | number
  ) => {
    const updatedItems = [...selectedStandardItems];

    // フィールドに応じた適切な型変換
    let convertedValue: string | number;
    if (field === "description") {
      // description は文字列のまま
      convertedValue = String(value);
    } else {
      // unitPrice と amount は数値に変換
      convertedValue =
        typeof value === "string" ? parseFloat(value) || 0 : value;
    }

    updatedItems[index] = {
      ...updatedItems[index],
      [field]: convertedValue,
    };

    setSelectedStandardItems(updatedItems);
    form.setValue("standardItems", updatedItems);

    // 合計金額を再計算
    calculateTotal(cleaningRecords, selectedRecords, updatedItems);
  };

  // 合計金額の計算
  const calculateTotal = (
    records: CleaningRecordWithApartment[],
    selectedIds: string[],
    standardItems: SelectedStandardItem[] = []
  ) => {
    // 清掃記録の合計
    const cleaningTotal = records
      .filter((record) => selectedIds.includes(record.id.toString()))
      .reduce((sum, record) => sum + record.amount, 0);

    // 標準項目の合計
    const standardItemsTotal = standardItems.reduce(
      (sum, item) => sum + item.unitPrice * item.amount,
      0
    );

    // 合計金額を設定
    const total = cleaningTotal + standardItemsTotal;
    setTotalAmount(total);
  };

  // フォーム送信処理
  const onSubmit = async (values: InvoiceEditFormValues) => {
    try {
      setIsLoading(true);

      // バリデーション: 清掃記録か標準項目のいずれかが選択されていること
      if (
        values.cleaningRecordIds.length === 0 &&
        (!values.standardItems || values.standardItems.length === 0)
      ) {
        toast.error("清掃記録か標準項目のいずれかを選択してください");
        return;
      }

      // 更新用のデータを準備
      const updateData = {
        id: values.id,
        billingMonth: values.billingMonth,
        issueDate: new Date(values.issueDate),
        memo: values.memo || null,
        cleaningRecordIds: values.cleaningRecordIds.map((id) => parseInt(id)),
        totalAmount,
        billingInfoId: values.billingInfoId
          ? parseInt(values.billingInfoId)
          : undefined,
        standardItems: values.standardItems,
      };

      // 請求書を更新
      const result = await updateInvoiceAction(updateData);

      if (result.success) {
        toast.success("請求書を更新しました");
        router.push(`/dashboard/invoice/${values.id}`);
        router.refresh();
      } else {
        toast.error(`更新に失敗しました: ${result.error}`);
      }
    } catch (error) {
      console.error("Error updating invoice:", error);
      toast.error(
        `請求書の更新中にエラーが発生しました: ${(error as Error).message}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  return {
    form,
    isLoading,
    cleaningRecords,
    selectedRecords,
    totalAmount,
    billingInfos,
    standardItems,
    selectedStandardItems,
    onBillingMonthChange,
    handleRecordSelection,
    addStandardItem,
    removeStandardItem,
    updateStandardItem,
    onSubmit,
  };
}
