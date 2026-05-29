import { useAppAlert } from "@/app/context/AlertContext";
import IconTextButton from "@/components/custom/IconTextButton";
import FormSelect from "@/components/formsComponents/FormSelect";
import { router } from "expo-router";
import { View } from "react-native";
import { getSelectActionButton } from "../../services/getSelectActionButton";

export default function NewFooterActions({
  type,
  quotationTerms,
  selectedAction,
  setSelectedAction,
  draftData,
  onAction,
  clickPublishInvoiceDraft,
  handleTableAction,
  handleQuotationTableAction,
  handleBidsTableAction,
  handlePurchaseOrderAction,
  handlePreOrderAction,
  refetchDraftData,
  isShowProceed,
  bidsRequestSubmit,
  bidRemarks,
}: any) {
  const { showAlert } = useAppAlert();
  const status = draftData?.current_status;

  const handleProceed = () => {
    if (!selectedAction) return;

    const BUYER_ACTIONS = ["accept", "reject", "returned", "negotiate"];

    // return;

    // BUYER ACTIONS

    if (BUYER_ACTIONS.includes(selectedAction) &&
      type !== "pre-order") {
      if (type === "bids") {
        bidsRequestSubmit({
          id: draftData?.quotation_id,   // make sure id is correct
          selectedAction,
          remarks: bidRemarks,
          items: draftData?.items || [],
        });
      } else {
        onAction?.(selectedAction, draftData);
      }
      return;
    }

    // SELLER ACTIONS

    if (status === "PUBLISHED" && selectedAction === "revertToDraft") {
      // verifyAndPublish
      showAlert({
        type: "warning",
        message: "Are you sure you want to move this invoice to draft?",
        onConfirm: () => {
          clickPublishInvoiceDraft(status);
        },
      });
      return;
    } else if (
      (status === "DRAFT" ||
        status === "RETURNED") && selectedAction === "verifyAndPublish"
    ) {
      clickPublishInvoiceDraft(status);
      return;
    } else if (
      (status === "DRAFT" ||
        status === "RETURNED") && selectedAction === "savedToDraft"
    ) {
      clickPublishInvoiceDraft("SAVEDTODRAFT");
      return;
    }

    //Quotation
    if (type === "quotation") {
      if (selectedAction === "savedToDraft") {
        clickPublishInvoiceDraft("SAVEDTODRAFT");
        return;
      }

      if (status === "DRAFT" && selectedAction === "verifyAndPublish") {
        clickPublishInvoiceDraft("DRAFT", quotationTerms);
        return;
      }
    }

    if (type === "bids") {
      if (selectedAction === "negotiate" && status === "SENT") {
        clickPublishInvoiceDraft("NEGOTIATE");
        return;
      }
    }

    const isDelete = selectedAction === "delete";

    const onSuccess = () => {
      if (isDelete) {
        if (type === "quotation") {
          router.replace("/dashboard/quotation"); //  redirect
        } else {
          router.replace("/dashboard/sales-invoices"); //  redirect
        }
      } else {
        setSelectedAction("");
        refetchDraftData((prev: any) => !prev); //  refresh
      }
    };
    if (type === "quotation") {
      handleQuotationTableAction(selectedAction, draftData, onSuccess);
      return;
    } else if (type === "bids") {
      handleBidsTableAction(selectedAction, draftData, onSuccess);
      return;
    } else if (type === "purchase-order") {
      handlePurchaseOrderAction(selectedAction, draftData, onSuccess);
      return;
    } else if (type === "pre-order") {
      handlePreOrderAction(selectedAction, draftData, onSuccess);
    } else {
      handleTableAction(selectedAction, draftData, onSuccess);
    }
  };

  return (
    <View className="mt-6 mb-10 flex-row justify-center gap-3">
      {draftData && getSelectActionButton(draftData, type)?.length > 0 && (
        <FormSelect
          label="Select Action Button"
          options={getSelectActionButton(draftData, type) as any}
          selectedValue={selectedAction}
          onValueChange={(val: any) => {
            setSelectedAction(val);
          }}
        />
      )}

      {/* Proceed */}
      {isShowProceed.length > 0 && (
        <View className=" my-1">
          <IconTextButton
            title="Proceed"
            bgColor="bg-green-600"
            onPress={handleProceed}
            disabled={!selectedAction}
          />
        </View>
      )}
      {/* Cancel */}
      <View className=" my-1">
        <IconTextButton
          title="Cancel"
          bgColor="bg-red-500"
          onPress={() => router.back()}
        />
      </View>
    </View>
  );
}
