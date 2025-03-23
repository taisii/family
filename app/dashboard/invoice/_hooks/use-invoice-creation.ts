import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getUnbilledCleaningRecords, createInvoice } from "../actions";
import { CleaningRecordWithApartment } from "../_components/cleaning-records-table";

// フォームのスキーマ定義
export const invoiceFormSchema = z.object({
  clientId: z.string().min(1, "クライアントを選択してください"),
  billingMonth: z.string().min(1, "請求月を選択してください"),
  issueDate: z.string().min(1, "発行日を入力してください"),
  memo: z.string().optional(),
  cleaningRecordIds: z
    .array(z.string())
    .min(1, "少なくとも1つの清掃記録を選択してください"),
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

  // 前月をデフォルト値として設定
  const prevMonth = dayjs().subtract(1, "month").format("YYYYMM");

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      billingMonth: prevMonth,
      issueDate: dayjs().format("YYYY-MM-DD"),
      cleaningRecordIds: [],
    },
  });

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
      calculateTotal(records as CleaningRecordWithApartment[], recordIds);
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
      calculateTotal(records as CleaningRecordWithApartment[], recordIds);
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
    calculateTotal(cleaningRecords, newSelectedRecords);
  };

  // 合計金額の計算
  const calculateTotal = (
    records: CleaningRecordWithApartment[],
    selectedIds: string[]
  ) => {
    const total = records
      .filter((record) => selectedIds.includes(record.id.toString()))
      .reduce((sum, record) => sum + record.unitPrice * record.amount, 0);

    setTotalAmount(total);
  };

  // フォーム送信処理
  const onSubmit = async (values: InvoiceFormValues) => {
    if (selectedRecords.length === 0) {
      toast.error("請求対象の清掃記録を選択してください");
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
    onClientChange,
    onBillingMonthChange,
    handleRecordSelection,
    onSubmit,
  };
}
