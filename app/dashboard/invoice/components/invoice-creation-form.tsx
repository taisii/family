"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import dayjs from "dayjs";
import { Client, CleaningRecord, Apartment } from "@prisma/client";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { getUnbilledCleaningRecords, createInvoice } from "../actions";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

// 拡張された清掃記録の型
type CleaningRecordWithApartment = CleaningRecord & {
  apartment: Apartment;
};

const formSchema = z.object({
  clientId: z.string().min(1, "クライアントを選択してください"),
  billingMonth: z.string().min(1, "請求月を選択してください"),
  issueDate: z.string().min(1, "発行日を入力してください"),
  memo: z.string().optional(),
  cleaningRecordIds: z
    .array(z.string())
    .min(1, "少なくとも1つの清掃記録を選択してください"),
});

export default function InvoiceCreationForm({
  clients,
}: {
  clients: Client[];
}) {
  const router = useRouter();
  const [cleaningRecords, setCleaningRecords] = useState<
    CleaningRecordWithApartment[]
  >([]);
  const [selectedRecords, setSelectedRecords] = useState<string[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // 前月をデフォルト値として設定
  const prevMonth = dayjs().subtract(1, "month").format("YYYYMM");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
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
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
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

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="clientId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>クライアント</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    onClientChange(value);
                  }}
                  value={field.value}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="クライアントを選択" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id.toString()}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="billingMonth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>請求月</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    onBillingMonthChange(value);
                  }}
                  value={field.value}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="請求月を選択" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {/* 過去6ヶ月分の選択肢を表示 */}
                    {Array.from({ length: 6 }).map((_, i) => {
                      const monthValue = dayjs()
                        .subtract(i, "month")
                        .format("YYYYMM");
                      const monthDisplay = dayjs()
                        .subtract(i, "month")
                        .format("YYYY年MM月");
                      return (
                        <SelectItem key={i} value={monthValue}>
                          {monthDisplay}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="issueDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>発行日</FormLabel>
                <FormControl>
                  <Input type="date" {...field} disabled={isLoading} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="memo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>備考</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="備考があれば入力してください"
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4">請求対象の清掃記録</h3>

          {isLoading ? (
            <p className="text-center py-10">読み込み中...</p>
          ) : cleaningRecords.length === 0 ? (
            <p className="text-muted-foreground">
              クライアントと請求月を選択すると、未請求の清掃記録が表示されます。
            </p>
          ) : (
            <div className="space-y-4">
              <Card>
                <CardContent className="pt-6">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left pb-2">選択</th>
                        <th className="text-left pb-2">日付</th>
                        <th className="text-left pb-2">アパート</th>
                        <th className="text-right pb-2">単価</th>
                        <th className="text-right pb-2">数量</th>
                        <th className="text-right pb-2">金額</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cleaningRecords.map((record) => (
                        <tr key={record.id} className="border-b">
                          <td className="py-3">
                            <Checkbox
                              checked={selectedRecords.includes(
                                record.id.toString()
                              )}
                              onCheckedChange={(checked) =>
                                handleRecordSelection(
                                  record.id.toString(),
                                  checked === true
                                )
                              }
                              disabled={isLoading}
                            />
                          </td>
                          <td className="py-3">
                            {dayjs(record.cleaningDate).format("YYYY/MM/DD")}
                          </td>
                          <td className="py-3">{record.apartment?.name}</td>
                          <td className="py-3 text-right">
                            {record.unitPrice.toLocaleString()}円
                          </td>
                          <td className="py-3 text-right">{record.amount}</td>
                          <td className="py-3 text-right">
                            {(
                              record.unitPrice * record.amount
                            ).toLocaleString()}
                            円
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={5} className="text-right pt-4 font-bold">
                          合計金額:
                        </td>
                        <td className="text-right pt-4 font-bold">
                          {totalAmount.toLocaleString()}円
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </CardContent>
              </Card>

              {/* バリデーションメッセージ */}
              {selectedRecords.length === 0 && (
                <p className="text-destructive text-sm">
                  少なくとも1つの清掃記録を選択してください
                </p>
              )}

              {/* 請求書作成ボタン */}
              <div className="flex justify-end mt-6">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isLoading || selectedRecords.length === 0}
                >
                  {isLoading ? "処理中..." : "請求書を作成する"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </form>
    </Form>
  );
}
