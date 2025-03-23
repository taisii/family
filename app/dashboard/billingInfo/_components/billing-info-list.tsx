"use client";

import { useState } from "react";
import { BillingInfo } from "@prisma/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Star } from "lucide-react";
import { useBillingInfoOperations } from "./billing-info-operations-provider";
import { Badge } from "@/components/ui/badge";
import { BillingInfoForm } from "./billing-info-form";
import { DeleteBillingInfoDialog } from "./delete-billing-info-dialog";

type BillingInfoListProps = {
  billingInfos: BillingInfo[];
};

/**
 * 請求元情報一覧を表示するコンポーネント
 */
export function BillingInfoList({ billingInfos }: BillingInfoListProps) {
  const [selectedBillingInfo, setSelectedBillingInfo] =
    useState<BillingInfo | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { startLoading } = useBillingInfoOperations();

  // 空の場合のUI
  if (billingInfos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-muted/50 rounded-lg">
        <p className="text-muted-foreground mb-2">
          請求元情報が登録されていません
        </p>
        <p className="text-sm text-muted-foreground mb-4">
          「新規登録」ボタンから請求元情報を登録してください。
        </p>
      </div>
    );
  }

  const handleEditClick = (billingInfo: BillingInfo) => {
    setSelectedBillingInfo(billingInfo);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (billingInfo: BillingInfo) => {
    setSelectedBillingInfo(billingInfo);
    setIsDeleteDialogOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedBillingInfo(null);
  };

  const handleDeleteDialogClose = () => {
    setIsDeleteDialogOpen(false);
    setSelectedBillingInfo(null);
  };

  const handleFormSubmit = () => {
    startLoading();
    handleFormClose();
  };

  const handleDeleteConfirm = () => {
    startLoading();
    handleDeleteDialogClose();
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {billingInfos.map((billingInfo) => (
          <Card key={billingInfo.id} className="flex flex-col">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <CardTitle className="text-xl flex items-center gap-2">
                  {billingInfo.name}
                  {billingInfo.isDefault && (
                    <Badge variant="default" className="bg-primary">
                      <Star className="h-3 w-3 mr-1" />
                      デフォルト
                    </Badge>
                  )}
                </CardTitle>
              </div>
              <CardDescription>
                〒{billingInfo.postalCode} {billingInfo.address}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow pb-2">
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-medium">請求名義：</span>
                  {billingInfo.billerName}
                </p>
                <p>
                  <span className="font-medium">請求住所：</span>
                  {billingInfo.billerAddress}
                </p>
                <p>
                  <span className="font-medium">振込先：</span>
                  {billingInfo.bankName} {billingInfo.branchName}
                </p>
                <p>
                  <span className="font-medium">口座種別：</span>
                  {billingInfo.accountType}
                </p>
                <p>
                  <span className="font-medium">口座番号：</span>
                  {billingInfo.accountNumber}
                </p>
                <p>
                  <span className="font-medium">口座名義：</span>
                  {billingInfo.accountHolder}
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleEditClick(billingInfo)}
              >
                <Edit className="h-4 w-4 mr-1" />
                編集
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleDeleteClick(billingInfo)}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                削除
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {selectedBillingInfo && (
        <>
          <BillingInfoForm
            isOpen={isFormOpen}
            onClose={handleFormClose}
            onSubmit={handleFormSubmit}
            billingInfo={selectedBillingInfo}
          />

          <DeleteBillingInfoDialog
            isOpen={isDeleteDialogOpen}
            onClose={handleDeleteDialogClose}
            onConfirm={handleDeleteConfirm}
            billingInfo={selectedBillingInfo}
          />
        </>
      )}
    </>
  );
}
