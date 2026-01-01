import type { BillingInfo } from "@prisma/client";
import type { FieldPath, UseFormReturn } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// billingInfoIdフィールドを持つ任意の型を受け入れるようにジェネリック型を定義
interface InvoiceFormBillingInfoProps<
  TFormValues extends { billingInfoId?: string },
> {
  form: UseFormReturn<TFormValues>;
  billingInfos: BillingInfo[];
}

/**
 * 請求元情報選択コンポーネント
 */
export function InvoiceFormBillingInfo<
  TFormValues extends { billingInfoId?: string },
>({ form, billingInfos }: InvoiceFormBillingInfoProps<TFormValues>) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">請求元情報</h3>

      <FormField
        control={form.control}
        name={"billingInfoId" as FieldPath<TFormValues>}
        render={({ field }) => (
          <FormItem>
            <FormLabel>請求元情報</FormLabel>
            <Select
              onValueChange={field.onChange}
              defaultValue={field.value}
              value={field.value}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="請求元情報を選択" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {billingInfos.length > 0 ? (
                  billingInfos.map((info) => (
                    <SelectItem key={info.id} value={info.id.toString()}>
                      {info.name}
                      {info.isDefault && " (デフォルト)"}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>
                    請求元情報が登録されていません
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
