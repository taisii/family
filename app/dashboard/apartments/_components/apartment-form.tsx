"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { Apartment, Client } from "@prisma/client";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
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
import { useApartmentData } from "../_hooks/useApartmentData";
import { createApartment, updateApartment } from "../actions";

type ApartmentFormProps = {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  apartment: (Apartment & { client: Client }) | null;
};

const formSchema = z.object({
  name: z.string().min(1, { message: "名前は必須です" }),
  clientId: z.string().min(1, { message: "クライアントは必須です" }),
  unitPrice: z.coerce
    .number<number>()
    .min(0, { message: "料金は0以上の数値を入力してください" }),
});

type FormValues = z.infer<typeof formSchema>;

export function ApartmentForm({
  isOpen,
  onClose,
  clients,
  apartment,
}: ApartmentFormProps) {
  const router = useRouter();
  const { refreshData } = useApartmentData();
  const isEditing = !!apartment;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      clientId: "",
      unitPrice: 0,
    },
  });

  useEffect(() => {
    if (apartment) {
      form.reset({
        name: apartment.name,
        clientId: apartment.clientId.toString(),
        unitPrice: apartment.unitPrice,
      });
    } else {
      form.reset({
        name: "",
        clientId: "",
        unitPrice: 0,
      });
    }
  }, [apartment, form]);

  const onSubmit = async (values: FormValues) => {
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const result =
        isEditing && apartment
          ? await updateApartment({
              id: apartment.id,
              name: values.name,
              clientId: parseInt(values.clientId, 10),
              unitPrice: values.unitPrice,
            })
          : await createApartment({
              name: values.name,
              clientId: parseInt(values.clientId, 10),
              unitPrice: values.unitPrice,
            });

      if (!result.success) {
        toast.error(result.error.message || "保存に失敗しました");
        return;
      }

      toast.success(
        isEditing ? "アパートを更新しました" : "アパートを追加しました",
      );

      // データをリフレッシュして最新の状態にする
      router.refresh();

      // リフレッシュをトリガーしてデータ再取得を開始
      console.log("Apartment form: triggering data refresh via SWR mutate");
      await refreshData(); // SWRキャッシュを再検証

      onClose(); // 成功時にダイアログを閉じる
    } catch (error) {
      console.error("Error saving apartment:", error);
      toast.error("エラーが発生しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Prevent dialog from closing during submission
  const handleOpenChange = (open: boolean) => {
    if (!open && !isSubmitting) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px] max-w-[95vw] p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "アパートを編集" : "アパートを追加"}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>アパート名</FormLabel>
                  <FormControl required>
                    <Input
                      placeholder="アパート名を入力"
                      {...field}
                      disabled={isSubmitting}
                      className="w-full"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="clientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>クライアント</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    value={field.value}
                    disabled={isSubmitting}
                  >
                    <FormControl required>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="クライアントを選択" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-[40vh]">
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
              name="unitPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>清掃単価（円）</FormLabel>
                  <FormControl required>
                    <Input
                      type="number"
                      placeholder="単価を入力"
                      {...field}
                      disabled={isSubmitting}
                      className="w-full"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
                className="w-full sm:w-auto order-2 sm:order-1"
              >
                キャンセル
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto order-1 sm:order-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditing ? "更新中..." : "登録中..."}
                  </>
                ) : isEditing ? (
                  "更新する"
                ) : (
                  "登録する"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
