import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  getUnbilledCleaningRecords,
  createInvoice,
  fetchBillingInfosAction,
  fetchStandardItemsAction,
} from "../actions";
import { CleaningRecordWithApartment } from "../_components/cleaning-records-table";
import { BillingInfo, StandardItem } from "@prisma/client";

// 標準項目の選択用インターフェース
interface SelectedStandardItem {
  id: number;
  description: string;
  unitPrice: number;
  amount: number;
}

// フォームのスキーマ定義
export const invoiceFormSchema = z.object({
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
      })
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
  const [isLoading, setIsLoading] = useState(false);
  const [billingInfos, setBillingInfos] = useState<BillingInfo[]>([]);
  const [standardItems, setStandardItems] = useState<StandardItem[]>([]);
  const [selectedStandardItems, setSelectedStandardItems] = useState<
    SelectedStandardItem[]
  >([]);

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

  // コンポーネントマウント時に請求元情報と標準項目を取得
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // 請求元情報を取得
        const billingInfoResult = await fetchBillingInfosAction();
        if (billingInfoResult.success && billingInfoResult.data) {
          setBillingInfos(billingInfoResult.data);

          // デフォルトの請求元情報を設定
          const defaultBillingInfo = billingInfoResult.data.find(
            (info) => info.isDefault
          );
          if (defaultBillingInfo) {
            form.setValue("billingInfoId", defaultBillingInfo.id.toString());
          }
        }

        // 標準項目を取得
        const standardItemsResult = await fetchStandardItemsAction();
        if (standardItemsResult.success && standardItemsResult.data) {
          setStandardItems(standardItemsResult.data);
        }
      } catch (error) {
        console.error("Error fetching initial data:", error);
        toast.error("初期データの取得中にエラーが発生しました");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [form]);

  // クライアント選択時に該当する未請求清掃記録を取得
  const onClientChange = async (clientId: string) => {
    if (!clientId) return;

    try {
      setIsLoading(true);
      const records = await getUnbilledCleaningRecords(
        parseInt(clientId),
        form.getValues().billingMonth
      );
      setCleaningRecords(records as CleaningRecordWithApartment[]);

      // デフォルトですべての記録を選択
      const recordIds = records.map((r) => r.id.toString());
      setSelectedRecords(recordIds);
      form.setValue("cleaningRecordIds", recordIds);

      // 合計金額を計算
      calculateTotal(
        records as CleaningRecordWithApartment[],
        recordIds,
        selectedStandardItems
      );
    } catch (error) {
      console.error("Error fetching unbilled records:", error);
      toast.error("清掃記録の取得中にエラーが発生しました");
    } finally {
      setIsLoading(false);
    }
  };

  // 請求月変更時にも記録を再取得
  const onBillingMonthChange = async (month: string) => {
    const clientId = form.getValues().clientId;
    if (!clientId) return;

    try {
      setIsLoading(true);
      const records = await getUnbilledCleaningRecords(
        parseInt(clientId),
        month
      );
      setCleaningRecords(records as CleaningRecordWithApartment[]);

      // 選択をリセット
      const recordIds = records.map((r) => r.id.toString());
      setSelectedRecords(recordIds);
      form.setValue("cleaningRecordIds", recordIds);

      // 合計金額を計算
      calculateTotal(
        records as CleaningRecordWithApartment[],
        recordIds,
        selectedStandardItems
      );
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
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: typeof value === "string" ? parseFloat(value) || 0 : value,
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

    setTotalAmount(cleaningTotal + standardItemsTotal);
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

    try {
      setIsLoading(true);
      // 選択された清掃記録IDを数値に変換
      const cleaningRecordIds = values.cleaningRecordIds.map((id) =>
        parseInt(id)
      );

      await createInvoice({
        clientId: parseInt(values.clientId),
        billingMonth: values.billingMonth,
        issueDate: new Date(values.issueDate),
        memo: values.memo || null,
        cleaningRecordIds: cleaningRecordIds,
        totalAmount: totalAmount,
        billingInfoId: values.billingInfoId
          ? parseInt(values.billingInfoId)
          : undefined,
        standardItems: values.standardItems || [],
      });

      toast.success("請求書を作成しました");
      router.push("/dashboard/invoice");
    } catch (error) {
      console.error("Error creating invoice:", error);
      toast.error("請求書の作成中にエラーが発生しました");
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
    onClientChange,
    onBillingMonthChange,
    handleRecordSelection,
    addStandardItem,
    removeStandardItem,
    updateStandardItem,
    onSubmit,
  };
}
