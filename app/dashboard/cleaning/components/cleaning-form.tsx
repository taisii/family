"use client";

import { useEffect } from "react";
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
  clientId: z.string().min(1, { message: "クライアントは必須です" }),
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

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: dayjs().format("YYYY-MM-DD"),
      apartmentId: "",
      clientId: "",
    },
  });

  useEffect(() => {
    if (record) {
      form.reset({
        date: dayjs(record.cleaningDate).format("YYYY-MM-DD"),
        apartmentId: record.apartmentId ? record.apartmentId.toString() : "",
        clientId: record.clientId ? record.clientId.toString() : "",
      });
    } else {
      form.reset({
        date: dayjs().format("YYYY-MM-DD"),
        apartmentId: "",
        clientId: "",
      });
    }
  }, [record, form]);

  const onSubmit = async (values: FormValues) => {
    try {
      const formData = {
        date: new Date(values.date),
        apartmentId: parseInt(values.apartmentId),
        clientId: parseInt(values.clientId),
      };

      if (isEditing && record) {
        const result = await updateCleaningRecord(record.id, formData);
        if (result.success) {
          toast.success("清掃記録を更新しました");
          onClose();
        } else {
          toast.error(result.error || "更新に失敗しました");
        }
      } else {
        const result = await createCleaningRecord(formData);
        if (result.success) {
          toast.success("清掃記録を追加しました");
          onClose();
        } else {
          toast.error(result.error || "作成に失敗しました");
        }
      }
    } catch (error) {
      console.error("Error saving cleaning record:", error);
      toast.error("エラーが発生しました");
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
                  <FormLabel>日付</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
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
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    value={field.value}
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
              name="clientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>クライアント</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="クライアントを選択" />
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

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                キャンセル
              </Button>
              <Button type="submit">{isEditing ? "更新" : "追加"}</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
