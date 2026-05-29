import bharatConnectLogo from "@/assets/images/bharat-connect/bharat-connect-logo.png";
import { current } from "@reduxjs/toolkit";
import { Image, Text, View } from "react-native";

type ActionOption = {
  label: string | React.ReactNode;
  value: string;
};

export const getSelectActionButton = (
  draftData: any,
  getType?: string,
): ActionOption[] => {
  const { current_status, payment_status, linked_sales_invoice_id, invoice_locked } = draftData;

  //     Buyer Side Action

  const isBuyer = !!linked_sales_invoice_id || getType === "bids" || getType === "purchase-order";

  // ================= BUYER =================
  if (isBuyer) {
    if (getType === "bids") {
      if (current_status === "SENT" && !invoice_locked) {
        return [
          { label: "Negotiate", value: "negotiate" },
          { label: "Accept", value: "accept" },
          { label: "Reject", value: "reject" },
        ];
      }

      return []; // no dropdown for other statuses
    }
    if (getType === "purchase-order") {
      if (current_status === "DRAFT") {
        return [
          { label: "Verify & Publish", value: "publishPurchaseOrder" },
          { label: "Saved To Draft", value: "savePurchaseOrderToDraft" },
        ]
      }
      if (current_status === "PUBLISHED") {
        return [
          { label: "Sent To Seller", value: "sentToSeller" },
          { label: "Reopen", value: "reopen" },
        ]
      }
      if(current_status === "SENT_TO_SELLER" || current_status === "REJECTED" || current_status === "CONVERTED_TO_INVOICE") {
        return [
          { label: "Download", value: "download" },
        ]
      }
      return [];
    }

    if (current_status === "RECEIVED") {
      return [
        { label: "Accept", value: "accept" },
        { label: "Reject", value: "reject" },
        { label: "Return", value: "returned" },
      ];
    }
    if (current_status === "ACCEPTED") {
      return [{ label: "Make Payment", value: "Payment Integration pending" }];
    }
    return [];
  }

  // if (getType?.toLowerCase() === "bids") {
  //   if (current_status === "SENT") {
  //     return [
  //       { label: "Negotiate", value: "negotiate" },
  //       { label: "Accept", value: "accept" },
  //       { label: "Reject", value: "reject" },
  //     ];
  //   }

  //   //  For all other statuses in bids → no dropdown
  //   return [];
  // }
  // ================= Selller Action =================
  // ================= SENT TO SELLER / PRE ORDER =================
  if (getType === "pre-order") {
    if (current_status === "SENT_TO_SELLER") {
      return [
        { label: "Accept", value: "accept" },
        { label: "Reject", value: "reject" },
      ];
    }
    if (current_status === "ACCEPTED") {
      return [
        { label: "Convert To Invoice", value: "convertToInvoice" },
      ];
    }
    if (current_status === "CONVERTED_TO_INVOICE") {
      return [
        { label: "Download", value: "download" },
      ]
    }
  }

  // ------------------ PUBLISHED ------------------
  if (current_status === "DRAFT" || current_status === "NEGOTIATION") {
    return [
      { label: "Verify & Publish", value: "verifyAndPublish" },
      { label: "Saved To Draft", value: "savedToDraft" },

      { label: "Delete", value: "delete" },
      { label: "Copy", value: "copy" },
    ];
  }
  if (current_status === "RETURNED") {
    return [
      { label: "Verify & Publish", value: "verifyAndPublish" },
      { label: "Saved To Draft", value: "savedToDraft" },

      { label: "Copy", value: "copy" },
    ];
  }
  const isBharatConnectEligible =
    draftData?.buyer_info?.b2b_id &&
    draftData?.buyer_info?.easebuuzz_id &&
    draftData?.seller_info?.b2b_id &&
    draftData?.seller_info?.easebuuzz_id;
  const renderBharatLabel = () => (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <Image
        source={bharatConnectLogo}
        style={{ width: 13, height: 13, marginRight: 4 }}
        resizeMode="contain"
      />
      <Text>Send To Bharat Connect</Text>
    </View>
  );

  if (current_status === "PUBLISHED" || current_status === "RECEIVED") {
    return [
      { label: "Send Invoice", value: "send" },

      ...(isBharatConnectEligible
        ? [
          {
            label: renderBharatLabel(),
            value: "sendToBhartConnect",
          },
        ]
        : []),

      { label: "Revert To Draft", value: "revertToDraft" },
      // { label: "Cancel", value: "cancel" },
      { label: "Download", value: "download" },
      { label: "Copy", value: "copy" },
    ];
  }

  // ------------------ SENT ------------------
  if(getType === "quotation") {
    if (current_status === "SENT") {
      return [
        { label: "Download", value: "download" },
        { label: "Download Proforma", value: "proforma" },
        { label: "Send Reminder", value: "sendReminder" },
      ];
    }
  }

  if (getType !== "quotation" && getType !== "pre-order" && getType !== "bids") {
    if (current_status === "SENT") {
      return [
        { label: "Download", value: "download" },
        // { label: "Cancel", value: "cancel" },
        { label: "Acceptance Reminder", value: "acceptanceReminder" },
        { label: "Copy", value: "copy" },
      ];
    }
  }


  // ------------------ PAYMENT REQUESTED ------------------
  if (current_status === "PAYMENT_REQUESTED") {
    return [
      { label: "Download", value: "download" },
      // { label: "Cancel", value: "cancel" },
      { label: "Payment Reminder", value: "paymentReminder" },
      { label: "Copy", value: "copy" },
    ];
  }

  // ACCEPTED STATUS FOR QUOTATION
  if (getType === "quotation") {
    if (current_status === "ACCEPTED") {
      return [
        { label: "Download", value: "download" },
        { label: "Download Proforma", value: "proforma" },
      ]
    }
  }

  // ------------------ ACCEPTED ------------------
  if (getType !== "pre-order" && getType !== "quotation") {
    if (
      current_status === "ACCEPTED" ||
      current_status === "PAYMENT_REQUESTED_REJECTED" ||
      current_status === "PAYMENT_REQUESTED_CANCELED" ||
      current_status === "PAYMENT_REQUESTED_CANCELLED"
    ) {
      return [
        { label: "Request Payment", value: "requestPayment" },
        { label: "Record Manual Payment", value: "manualPayment" },
        { label: "Mark Invoice Finance", value: "invoiceFinance" },
        { label: "Request Financing", value: "requestFinancing" },
        { label: "Close Invoice", value: "closeInvoice" },
        // { label: "Cancel", value: "cancel" },
      ];
    }
  }

  // ------------------ PARTIAL ------------------
  if (["PARTIALLY_PAID", "PARTIAL", "PARTIAL_PAID"].includes(current_status)) {
    return [
      { label: "View Payment Receipts", value: "viewReceipts" },
      { label: "Request Payment", value: "requestPayment" },
      { label: "Record Manual Payment", value: "manualPayment" },
      { label: "Close Invoice", value: "closeInvoice" },
    ];
  }

  // ------------------ PAID / CLOSED ------------------
  if (["PAID", "CLOSED"].includes(current_status)) {
    return [
      { label: "Download", value: "download" },
      { label: "View Payment Receipts", value: "viewReceipts" },
      { label: "Copy", value: "copy" },
    ];
  }

  // ------------------ CANCELLED ------------------
  if (current_status === "CANCELLED") {
    return [
      { label: "Download", value: "download" },
      { label: "Copy", value: "copy" },
    ];
  }

  // ------------------ REJECTED ------------------
  if (current_status === "REJECTED") {
    return [
      { label: "Download", value: "download" },
      { label: "Copy", value: "copy" },
    ];
  }

  // ------------------ RETURNED ------------------
  if (current_status === "RETURNED") {
    return [
      // { label: "Cancel", value: "cancel" },
      { label: "Copy", value: "copy" },
    ];
  }

  return [];
};
