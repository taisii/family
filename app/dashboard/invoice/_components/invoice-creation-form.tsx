"use client";

import { Client } from "@prisma/client";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormDescription,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { useInvoiceCreation } from "../_hooks/use-invoice-creation";
import { InvoiceFormBasicInfo } from "./invoice-form-basic-info";
import { CleaningRecordsTable } from "./cleaning-records-table";
import { LoadingState } from "./loading-state";

/**
 * 請求書作成フォームコンポーネント
 */
export default function InvoiceCreationForm({
  clients,
}: {
  clients: Client[];
}) {
  const {
    form,
    isLoading,
    cleaningRecords,
    selectedRecords,
    totalAmount,
    onClientChange,
    onBillingMonthChange,
    handleRecordSelection,
    onSubmit,
  } = useInvoiceCreation();

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* 基本情報入力セクション */}
        <InvoiceFormBasicInfo
          form={form}
          clients={clients}
          isLoading={isLoading}
          onClientChange={onClientChange}
          onBillingMonthChange={onBillingMonthChange}
        />

        {/* 請求対象の清掃記録セクション */}
        <FormField
          control={form.control}
          name="cleaningRecordIds"
          render={() => (
            <FormItem className="mt-8">
              <FormLabel className="text-lg font-semibold">
                請求対象の清掃記録
              </FormLabel>
              <FormDescription>
                請求書に含める清掃記録を選択してください
              </FormDescription>

              {isLoading ? (
                <LoadingState
                  message="読み込み中..."
                  className="py-10"
                  size="medium"
                />
              ) : (
                <div className="space-y-4">
                  <CleaningRecordsTable
                    records={cleaningRecords}
                    selectedRecords={selectedRecords}
                    totalAmount={totalAmount}
                    isLoading={isLoading}
                    onRecordSelection={handleRecordSelection}
                  />

                  {/* バリデーションメッセージ */}
                  {selectedRecords.length === 0 && (
                    <FormMessage>
                      少なくとも1つの清掃記録を選択してください
                    </FormMessage>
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
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
}
