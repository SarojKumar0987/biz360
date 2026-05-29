import { useAppAlert } from "@/app/context/AlertContext";
import IconTextButton from "@/components/custom/IconTextButton";
import { router } from "expo-router";
import { View, useWindowDimensions } from "react-native";

export default function FooterActions({
  type,
  clickPublishInvoiceDraft,
  isEditState,
  draftData,
  onAction,
}: any) {
  const { showAlert } = useAppAlert();
  const { width } = useWindowDimensions();

  const isMobile = width < 640;
  const isTablet = width >= 640 && width < 1024;

  const status = draftData?.current_status;
  const linkedSalesInvoiceId = draftData?.linked_sales_invoice_id == null;

  const showSaveDraft = isEditState && status === "DRAFT";
  const showCancel = true;

  const showPublishOrRevert =
    (isEditState && status === "DRAFT") ||
    (!isEditState && status === "PUBLISHED") ||
    status === "RETURNED" ||
    status === "RECEIVED";

  return (
    <View
      className={`mt-6 mb-10 px-2 ${
        isMobile ? "flex-col gap-3" : "flex-row items-center"
      }`}
    >
      {/* LEFT */}
      <View
        className={`${
          isMobile
            ? "flex-row justify-center gap-2 flex-wrap"
            : "flex-1 items-start"
        }`}
      >
        {!linkedSalesInvoiceId && type === "purchase" && (
          <IconTextButton
            title="Reject"
            bgColor="bg-red-500"
            onPress={() => onAction?.("reject", draftData)}
          />
        )}
      </View>

      {/* CENTER */}
      <View
        className={`${
          isMobile
            ? "flex-row flex-wrap justify-center gap-2"
            : "flex-row gap-2 justify-center flex-1"
        }`}
      >
        {showSaveDraft && (
          <IconTextButton
            title="Save Draft"
            bgColor="bg-purple-600"
            onPress={() => clickPublishInvoiceDraft("SAVEDTODRAFT")}
          />
        )}

        {showCancel && (
          <IconTextButton
            title="Cancel"
            bgColor="bg-red-500"
            onPress={() => {
              router.back();
            }}
          />
        )}

        {!linkedSalesInvoiceId && type === "purchase" && (
          <IconTextButton
            title="Return"
            bgColor="bg-blue-500"
            onPress={() => onAction?.("returned", draftData)}
          />
        )}

        {showPublishOrRevert && linkedSalesInvoiceId && (
          <IconTextButton
            title={
              status === "PUBLISHED" || status === "RECEIVED"
                ? "Revert To Draft"
                : "Verify & Publish"
            }
            bgColor="bg-green-600"
            onPress={() => {
              if (status === "PUBLISHED") {
                showAlert({
                  type: "warning",
                  message:
                    "Are you sure you want to move this invoice to draft?",
                  onConfirm: () => {
                    clickPublishInvoiceDraft(status);
                  },
                });
              } else {
                clickPublishInvoiceDraft(status);
              }
            }}
          />
        )}
      </View>

      {/* RIGHT */}
      <View
        className={`${
          isMobile ? "flex-row justify-center" : "flex-1 items-end"
        }`}
      >
        {!linkedSalesInvoiceId && type === "purchase" && (
          <IconTextButton
            title="Accept"
            bgColor="bg-green-600"
            onPress={() => onAction?.("accept", draftData)}
          />
        )}
      </View>
    </View>
  );
}
