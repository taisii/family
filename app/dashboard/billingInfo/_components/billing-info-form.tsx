"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BillingInfo } from "@prisma/client";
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { createBillingInfo, updateBillingInfo } from "../actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

// フォームのバリデーションスキーマ
const billingInfoSchema = z.object({
  name: z.string().min(1, "名前は必須です"),
  postalCode: z.string().min(1, "郵便番号は必須です"),
  address: z.string().min(1, "住所は必須です"),
  billerName: z.string().min(1, "請求名義は必須です"),
  billerAddress: z.string().min(1, "請求住所は必須です"),
  bankName: z.string().min(1, "銀行名は必須です"),
  branchName: z.string().min(1, "支店名は必須です"),
  accountType: z.string().min(1, "口座種別は必須です"),
  accountNumber: z.string().min(1, "口座番号は必須です"),
  accountHolder: z.string().min(1, "口座名義は必須です"),
  isDefault: z.boolean().default(false),
});

type BillingInfoFormValues = z.infer<typeof billingInfoSchema>;

type BillingInfoFormProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  billingInfo: BillingInfo | null;
};

/**
 * 請求元情報フォームコンポーネント
 */
export function BillingInfoForm({
  isOpen,
  onClose,
  onSubmit,
  billingInfo,
}: BillingInfoFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const isEditMode = !!billingInfo;

  // フォームの初期化
  const form = useForm<BillingInfoFormValues>({
    resolver: zodResolver(billingInfoSchema),
    defaultValues: billingInfo
      ? {
          name: billingInfo.name,
          postalCode: billingInfo.postalCode,
          address: billingInfo.address,
          billerName: billingInfo.billerName,
          billerAddress: billingInfo.billerAddress,
          bankName: billingInfo.bankName,
          branchName: billingInfo.branchName,
          accountType: billingInfo.accountType,
          accountNumber: billingInfo.accountNumber,
          accountHolder: billingInfo.accountHolder,
          isDefault: billingInfo.isDefault,
        }
      : {
          name: "",
          postalCode: "",
          address: "",
          billerName: "",
          billerAddress: "",
          bankName: "",
          branchName: "",
          accountType: "普通",
          accountNumber: "",
          accountHolder: "",
          isDefault: false,
        },
  });

  // billingInfoが変更されたらフォームの値を更新
  useEffect(() => {
    if (billingInfo) {
      form.reset({
        name: billingInfo.name,
        postalCode: billingInfo.postalCode,
        address: billingInfo.address,
        billerName: billingInfo.billerName,
        billerAddress: billingInfo.billerAddress,
        bankName: billingInfo.bankName,
        branchName: billingInfo.branchName,
        accountType: billingInfo.accountType,
        accountNumber: billingInfo.accountNumber,
        accountHolder: billingInfo.accountHolder,
        isDefault: billingInfo.isDefault,
      });
    } else {
      form.reset({
        name: "",
        postalCode: "",
        address: "",
        billerName: "",
        billerAddress: "",
        bankName: "",
        branchName: "",
        accountType: "普通",
        accountNumber: "",
        accountHolder: "",
        isDefault: false,
      });
    }
  }, [billingInfo, form]);

  // フォーム送信処理
  const handleFormSubmit = async (data: BillingInfoFormValues) => {
    try {
      setIsSaving(true);

      if (isEditMode && billingInfo) {
        // 更新
        await updateBillingInfo({
          id: billingInfo.id,
          ...data,
        });
        toast.success("請求元情報を更新しました");
      } else {
        // 新規作成
        await createBillingInfo(data);
        toast.success("請求元情報を作成しました");
      }

      onSubmit();
    } catch (error) {
      console.error("Failed to save billing info:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "請求元情報の保存に失敗しました"
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "請求元情報の編集" : "請求元情報の新規作成"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleFormSubmit)}
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>名前</FormLabel>
                  <FormControl>
                    <Input placeholder="例：○○会社用" {...field} />
                  </FormControl>
                  <FormDescription>
                    この名前はシステム内での識別用です
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="postalCode"
                render={({ field }) => (
                  <FormItem className="md:col-span-1">
                    <FormLabel>郵便番号</FormLabel>
                    <FormControl>
                      <Input placeholder="例：123-4567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>住所</FormLabel>
                    <FormControl>
                      <Input placeholder="例：東京都渋谷区..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="billerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>請求名義</FormLabel>
                  <FormControl>
                    <Input placeholder="例：株式会社○○" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="billerAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>請求住所</FormLabel>
                  <FormControl>
                    <Input placeholder="例：東京都渋谷区..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="bankName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>銀行名</FormLabel>
                    <FormControl>
                      <Input placeholder="例：○○銀行" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="branchName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>支店名</FormLabel>
                    <FormControl>
                      <Input placeholder="例：渋谷支店" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="accountType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>口座種別</FormLabel>
                    <FormControl>
                      <Input placeholder="例：普通" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="accountNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>口座番号</FormLabel>
                    <FormControl>
                      <Input placeholder="例：1234567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="accountHolder"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>口座名義</FormLabel>
                    <FormControl>
                      <Input placeholder="例：カ）○○" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="isDefault"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>デフォルトに設定</FormLabel>
                    <FormDescription>
                      この請求元情報をデフォルトとして使用します
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSaving}
              >
                キャンセル
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    保存中...
                  </>
                ) : (
                  "保存"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
