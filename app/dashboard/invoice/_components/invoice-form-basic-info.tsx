import { Client } from "@prisma/client";
import dayjs from "dayjs";
import { UseFormReturn } from "react-hook-form";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { InvoiceFormValues } from "../_hooks/use-invoice-creation";

interface InvoiceFormBasicInfoProps {
  form: UseFormReturn<InvoiceFormValues>;
  clients: Client[];
  isLoading: boolean;
  onClientChange: (clientId: string) => void;
  onBillingMonthChange: (month: string) => void;
}

/**
 * 請求書の基本情報入力コンポーネント
 * クライアント、請求月、発行日、備考の入力フィールドを提供
 */
export function InvoiceFormBasicInfo({
  form,
  clients,
  isLoading,
  onClientChange,
  onBillingMonthChange,
}: InvoiceFormBasicInfoProps) {
  return (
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
  );
}
