"use client";

import { useEffect } from "react";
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

type ApartmentWithClient = Apartment & { client: Client };

type ApartmentFormProps = {
  isOpen: boolean;
  onClose: () => void;
  apartment?: ApartmentWithClient | null;
  clients: Client[];
};

const formSchema = z.object({
  name: z.string().min(1, { message: "名前は必須です" }),
  clientId: z.string().min(1, { message: "クライアントは必須です" }),
});

type FormValues = z.infer<typeof formSchema>;

export function ApartmentForm({
  isOpen,
  onClose,
  apartment,
  clients,
}: ApartmentFormProps) {
  const isEditing = !!apartment;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      clientId: "",
    },
  });

  useEffect(() => {
    if (apartment) {
      form.reset({
        name: apartment.name,
        clientId: apartment.clientId.toString(),
      });
    } else {
      form.reset({
        name: "",
        clientId: "",
      });
    }
  }, [apartment, form]);

  const onSubmit = async (values: FormValues) => {
    try {
      if (isEditing && apartment) {
        await updateApartment({
          id: apartment.id,
          name: values.name,
          clientId: parseInt(values.clientId),
        });
        toast.success("アパートを更新しました");
      } else {
        await createApartment({
          name: values.name,
          clientId: parseInt(values.clientId),
        });
        toast.success("アパートを追加しました");
      }
      onClose();
    } catch (error) {
      console.error("Error saving apartment:", error);
      toast.error("エラーが発生しました");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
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
                    <Input placeholder="アパート名を入力" {...field} />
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
