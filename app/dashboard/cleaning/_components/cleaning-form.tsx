"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import dayjs from "dayjs";
import { Apartment, Client, CleaningRecord } from "@prisma/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { createCleaningRecord, updateCleaningRecord } from "../actions";
import { toast } from "sonner";
import { useCleaningData } from "../_hooks/useCleaningData";
import { OperationOverlay } from "@/components/common";

type CleaningRecordWithDetails = CleaningRecord & {
  apartment?: Apartment | null;
  client?: Client | null;
};

type CleaningFormProps = {
  isOpen: boolean;
  onClose: () => void;
  record?: CleaningRecordWithDetails | null;
  apartments: Apartment[];
  clients: Client[];
};

const formSchema = z.object({
  date: z.string().min(1, { message: "日付は必須です" }),
  apartmentId: z.string().min(1, { message: "アパートは必須です" }),
  amount: z.coerce.number().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function CleaningForm({
  isOpen,
  onClose,
  record,
  apartments,
  clients,
}: CleaningFormProps) {
  const isEditing = !!record;
  const [selectedClientName, setSelectedClientName] = useState<string>("");
  const { refreshData } = useCleaningData();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: dayjs().format("YYYY-MM-DD"),
      apartmentId: "",
      amount: undefined,
    },
  });

  const updateClientName = (apartmentId: string) => {
    if (!apartmentId) {
      setSelectedClientName("");
      return;
    }
    const selectedApartment = apartments.find(
      (apt) => apt.id.toString() === apartmentId
    );
    if (selectedApartment) {
      const client = clients.find((c) => c.id === selectedApartment.clientId);
      setSelectedClientName(client?.name || "不明なクライアント");
      form.setValue("amount", selectedApartment.unitPrice);
    } else {
      setSelectedClientName("");
    }
  };

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "apartmentId" && value.apartmentId) {
        updateClientName(value.apartmentId);
      }
    });
    return () => subscription.unsubscribe();
  }, [form, apartments, clients]);

  useEffect(() => {
    if (record) {
      form.reset({
        date: dayjs(record.cleaningDate).format("YYYY-MM-DD"),
        apartmentId: record.apartmentId ? record.apartmentId.toString() : "",
        amount: record.amount || undefined,
      });
      if (record.apartmentId) {
        updateClientName(record.apartmentId.toString());
      }
    } else {
      form.reset({
        date: dayjs().format("YYYY-MM-DD"),
        apartmentId: "",
        amount: undefined,
      });
      setSelectedClientName("");
    }
  }, [record, form, apartments, clients]);

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const selectedApartment = apartments.find(apt => apt.id.toString() === values.apartmentId);
      const clientId = selectedApartment?.clientId;

      if (!clientId) {
        toast.error("クライアント情報が見つかりません。");
        setIsSubmitting(false);
        return;
      }

      const formAmount = values.amount;
      const defaultAmount = selectedApartment?.unitPrice;
      const finalAmount = typeof formAmount === 'number' ? formAmount : (typeof defaultAmount === 'number' ? defaultAmount : 0);

      const formData = {
        cleaningDate: new Date(values.date),
        apartmentId: parseInt(values.apartmentId),
        clientId: clientId,
        amount: finalAmount,
      };

      if (isEditing && record) {
        const result = await updateCleaningRecord({ id: record.id, ...formData });
        if (result.success) {
          toast.success("清掃記録を更新しました");
          await refreshData();
        } else {
          toast.error(result.error || "更新に失敗しました");
        }
      } else {
        const result = await createCleaningRecord(formData);
        if (result.success) {
          toast.success("清掃記録を追加しました");
          await refreshData();
        } else {
          toast.error(result.error || "作成に失敗しました");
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
        <OperationOverlay isLoading={isSubmitting} message="処理中..." />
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
                  <FormLabel>日付</FormLabel>
                  <FormControl>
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
                  <FormLabel>アパート</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      updateClientName(value);
                    }}
                    defaultValue={field.value}
                    value={field.value}
                    disabled={isSubmitting}
                  >
                    <FormControl>
                      <SelectTrigger>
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
                          value === "" ? undefined : Number(value)
                        );
                      }}
                      disabled={isSubmitting}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {selectedClientName && (
              <div className="rounded-md border p-3 bg-muted/50">
                <div className="text-sm font-medium">クライアント</div>
                <div className="mt-1">{selectedClientName}</div>
              </div>
            )}
            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
                キャンセル
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (isEditing ? "更新中..." : "追加中...") : (isEditing ? "更新" : "追加")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
