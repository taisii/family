"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type {
  Apartment,
  CleaningRecord,
  Client,
  InvoiceItem,
} from "@prisma/client";
import dayjs from "dayjs";
import { Dices, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useCleaningData } from "../_hooks/useCleaningData";
import { createCleaningRecord, updateCleaningRecord } from "../actions";

export type CleaningRecordWithDetails = CleaningRecord & {
  apartment?: Apartment | null;
  client?: Client | null;
  invoiceItems?: InvoiceItem[];
};

type CleaningFormProps = {
  isOpen: boolean;
  onClose: () => void;
  record?: CleaningRecordWithDetails | null;
  apartments: Apartment[];
  clients: Client[];
  currentMonthCleaningRecords: CleaningRecordWithDetails[];
};

const formSchema = z.object({
  date: z.string().min(1, { message: "日付は必須です" }),
  apartmentId: z.string().min(1, { message: "アパートは必須です" }),
  clientId: z.string().min(1, { message: "管理会社は必須です" }),
  amount: z.coerce.number<number>().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function CleaningForm({
  isOpen,
  onClose,
  record,
  apartments,
  clients,
  currentMonthCleaningRecords,
}: CleaningFormProps) {
  const isEditing = !!record;
  const { refreshData } = useCleaningData();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: dayjs().format("YYYY-MM-DD"),
      apartmentId: "",
      clientId: "",
      amount: undefined,
    },
  });

  const handleApartmentChange = (apartmentId: string) => {
    const selectedApartment = apartments.find(
      (apt) => apt.id.toString() === apartmentId,
    );
    if (selectedApartment) {
      form.setValue("clientId", selectedApartment.clientId.toString());
      form.setValue("amount", selectedApartment.unitPrice);
    } else {
      form.setValue("clientId", "");
      form.setValue("amount", undefined);
    }
  };

  const handleRandomSelectGrandMaster = () => {
    // 1. "グランドマスター"クライアントを特定
    const grandMasterClient = clients.find(
      (client) => client.name === "グランドマスター",
    );
    if (!grandMasterClient) {
      toast.info("「グランドマスター」というクライアントが見つかりません。");
      return;
    }

    // 2. グランドマスターの物件をリストアップ
    const grandMasterApartments = apartments.filter(
      (apt) => apt.clientId === grandMasterClient.id,
    );

    // 3. 今月訪問済みのアパートIDのセットを作成
    const visitedApartmentIds = new Set(
      currentMonthCleaningRecords.map((rec) => rec.apartmentId),
    );

    // 4. 未訪問の物件候補を絞り込み
    const availableApartments = grandMasterApartments.filter(
      (apt) => !visitedApartmentIds.has(apt.id),
    );

    if (availableApartments.length === 0) {
      toast.info("今月訪問できるグランドマスターの物件はありません。");
      return;
    }

    // 5. ランダムに1つ選択 & 6. フォームに値を設定
    const randomApartment =
      availableApartments[
        Math.floor(Math.random() * availableApartments.length)
      ];
    form.setValue("apartmentId", randomApartment.id.toString());
    handleApartmentChange(randomApartment.id.toString());
    toast.success(`「${randomApartment.name}」を選択しました。`);
  };

  useEffect(() => {
    if (record) {
      form.reset({
        date: dayjs(record.cleaningDate).format("YYYY-MM-DD"),
        apartmentId: record.apartmentId?.toString() || "",
        clientId: record.clientId?.toString() || "",
        amount: record.amount ?? undefined,
      });
    } else {
      form.reset({
        date: dayjs().format("YYYY-MM-DD"),
        apartmentId: "",
        clientId: "",
        amount: undefined,
      });
    }
  }, [record, form]);

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const selectedApartment = apartments.find(
        (apt) => apt.id.toString() === values.apartmentId,
      );

      const finalAmount = values.amount ?? selectedApartment?.unitPrice ?? 0;

      const formData = {
        cleaningDate: new Date(values.date),
        apartmentId: parseInt(values.apartmentId, 10),
        clientId: parseInt(values.clientId, 10),
        amount: finalAmount,
      };

      if (isEditing && record) {
        const result = await updateCleaningRecord({
          id: record.id,
          ...formData,
        });
        if (result.success) {
          toast.success("清掃記録を更新しました");
          await refreshData();
        } else {
          toast.error(result.error.message || "更新に失敗しました");
        }
      } else {
        const result = await createCleaningRecord(formData);
        if (result.success) {
          toast.success("清掃記録を追加しました");
          await refreshData();
        } else {
          toast.error(result.error.message || "作成に失敗しました");
        }
      }
      onClose();
    } catch (error) {
      console.error("Error saving cleaning record:", error);
      toast.error("エラーが発生しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "清掃記録を編集" : "清掃記録を追加"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>日付</FormLabel>
                  <FormControl required>
                    <Input type="date" {...field} disabled={isSubmitting} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="apartmentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>アパート</FormLabel>
                  <div className="flex items-center gap-2">
                    <div className="flex-grow">
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          handleApartmentChange(value);
                        }}
                        defaultValue={field.value}
                        value={field.value}
                        disabled={isSubmitting}
                      >
                        <FormControl required>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="アパートを選択" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {apartments.map((apartment) => (
                            <SelectItem
                              key={apartment.id}
                              value={apartment.id.toString()}
                            >
                              {apartment.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {!isEditing && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={handleRandomSelectGrandMaster}
                        className="flex-shrink-0"
                        title="グランドマスター物件をランダム入力"
                      >
                        <Dices className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="clientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>管理会社</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isSubmitting || !form.watch("apartmentId")}
                  >
                    <FormControl required>
                      <SelectTrigger>
                        <SelectValue placeholder="管理会社を選択" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {clients.map((client) => (
                        <SelectItem
                          key={client.id}
                          value={client.id.toString()}
                        >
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
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>金額（オプション）</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="空欄の場合はアパートの単価が適用されます"
                      {...field}
                      value={field.value || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(
                          value === "" ? undefined : Number(value),
                        );
                      }}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
              >
                キャンセル
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSubmitting
                  ? isEditing
                    ? "更新中..."
                    : "追加中..."
                  : isEditing
                    ? "更新"
                    : "追加"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
