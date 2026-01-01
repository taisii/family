import type { StandardItem } from "@prisma/client";
import { Edit2, X } from "lucide-react";
import { useState } from "react";
import type { FieldPath, UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "../utils/formatters";

// 標準項目の選択用インターフェース
export interface SelectedStandardItem {
  id: number;
  description: string;
  unitPrice: number;
  amount: number;
}

// フォームで必要なフィールドの型定義
interface StandardItemsFormFields {
  standardItems?: SelectedStandardItem[];
}

interface InvoiceFormStandardItemsProps<
  TFormValues extends StandardItemsFormFields,
> {
  form: UseFormReturn<TFormValues>;
  standardItems: StandardItem[];
  selectedStandardItems: SelectedStandardItem[];
  addStandardItem: (item: StandardItem) => void;
  removeStandardItem: (index: number) => void;
  updateStandardItem: (
    index: number,
    field: keyof SelectedStandardItem,
    value: string | number,
  ) => void;
}

/**
 * 標準項目選択コンポーネント
 */
export function InvoiceFormStandardItems<
  TFormValues extends StandardItemsFormFields,
>({
  form,
  standardItems,
  selectedStandardItems,
  addStandardItem,
  removeStandardItem,
  updateStandardItem,
}: InvoiceFormStandardItemsProps<TFormValues>) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // アクティブな標準項目のみを表示
  const activeStandardItems = standardItems.filter((item) => item.isActive);

  // 編集モードの切り替え
  const toggleEditMode = (index: number) => {
    setEditingIndex(editingIndex === index ? null : index);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">標準項目</h3>

      {/* 標準項目の追加 */}
      <div className="flex gap-2">
        <Select
          onValueChange={(value) => {
            const selectedItem = standardItems.find(
              (item) => item.id === parseInt(value, 10),
            );
            if (selectedItem) {
              addStandardItem(selectedItem);
            }
          }}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="標準項目を選択して追加" />
          </SelectTrigger>
          <SelectContent>
            {activeStandardItems.length > 0 ? (
              activeStandardItems.map((item) => (
                <SelectItem key={item.id} value={item.id.toString()}>
                  {item.name} - {formatCurrency(item.defaultPrice)}
                </SelectItem>
              ))
            ) : (
              <SelectItem value="none" disabled>
                標準項目が登録されていません
              </SelectItem>
            )}
          </SelectContent>
        </Select>
      </div>

      {/* 選択された標準項目の表示 */}
      {selectedStandardItems.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>内容</TableHead>
              <TableHead className="text-right">単価</TableHead>
              <TableHead className="text-right">数量</TableHead>
              <TableHead className="text-right">金額</TableHead>
              <TableHead className="w-[100px]">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {selectedStandardItems.map((item, index) => (
              <TableRow key={`${item.id}-${index}`}>
                <TableCell>
                  {editingIndex === index ? (
                    <Input
                      value={item.description}
                      onChange={(e) =>
                        updateStandardItem(index, "description", e.target.value)
                      }
                    />
                  ) : (
                    item.description
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {editingIndex === index ? (
                    <Input
                      type="number"
                      value={item.unitPrice}
                      onChange={(e) =>
                        updateStandardItem(index, "unitPrice", e.target.value)
                      }
                      className="w-24 ml-auto"
                    />
                  ) : (
                    formatCurrency(item.unitPrice)
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {editingIndex === index ? (
                    <Input
                      type="number"
                      value={item.amount}
                      onChange={(e) =>
                        updateStandardItem(index, "amount", e.target.value)
                      }
                      className="w-20 ml-auto"
                    />
                  ) : (
                    item.amount
                  )}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(item.unitPrice * item.amount)}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      variant={editingIndex === index ? "default" : "ghost"}
                      size="icon"
                      onClick={() => toggleEditMode(index)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        removeStandardItem(index);
                        if (editingIndex === index) {
                          setEditingIndex(null);
                        }
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* フォームフィールド（値は上記UIで管理され、フォーム送信時に使用） */}
      <FormField
        control={form.control}
        name={"standardItems" as FieldPath<TFormValues>}
        render={() => <></>}
      />
    </div>
  );
}
