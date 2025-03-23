"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Apartment, Client } from "@prisma/client";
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
import { createApartment, updateApartment } from "../actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useApartmentOperations } from "./apartment-operations-provider";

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
    .number()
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
  const { startLoading, stopLoading, triggerRefresh } =
    useApartmentOperations();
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
      // ダイアログを閉じてローディング状態を開始
      onClose();
      startLoading();

      if (isEditing && apartment) {
        // 非同期処理を実行
        await updateApartment({
          id: apartment.id,
          name: values.name,
          clientId: parseInt(values.clientId),
          unitPrice: values.unitPrice,
        });

        toast.success("アパートを更新しました");
      } else {
        // 非同期処理を実行
        await createApartment({
          name: values.name,
          clientId: parseInt(values.clientId),
          unitPrice: values.unitPrice,
        });

        toast.success("アパートを追加しました");
      }

      // データをリフレッシュして最新の状態にする
      router.refresh();

      // リフレッシュをトリガーしてデータ再取得を開始
      console.log("Apartment form: triggering data refresh");
      triggerRefresh();

      // setSubmittingはここで即時解除
      setIsSubmitting(false);
    } catch (error) {
      console.error("Error saving apartment:", error);
      toast.error("エラーが発生しました");

      // エラー時は両方の状態を解除
      setIsSubmitting(false);
      stopLoading();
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
                  <FormLabel>アパート名</FormLabel>
                  <FormControl>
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
                  <FormLabel>クライアント</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    value={field.value}
                    disabled={isSubmitting}
                  >
                    <FormControl>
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
                  <FormLabel>清掃単価（円）</FormLabel>
                  <FormControl>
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
