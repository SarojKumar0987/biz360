import bharatConnectLogo from "@/assets/images/bharat-connect/bharat-connect-logo.png";
import { Image, Text, View } from "react-native";

export const getInvoiceActions = (
  row: any,
  handleTableAction: (type: string, row: any) => void,
) => {
  const { current_status, financing_status } = row;

  // ------------------ PUBLISHED ------------------
  if (current_status === "PUBLISHED") {
    return [
      // {
      //   label: "Cancel",
      //   icon: "close-circle-outline",
      //   onPress: () => handleTableAction("cancel", row),
      // },
      {
        label: "Send",
        icon: "send-outline",
        onPress: () => handleTableAction("send", row),
      },

      ...(row?.buyer_info?.b2b_id &&
      row?.buyer_info?.easebuuzz_id &&
      row?.seller_info?.b2b_id &&
      row?.seller_info?.easebuuzz_id
        ? [
            {
              label: (
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Image
                    source={bharatConnectLogo}
                    style={{ width: 13, height: 13, marginRight: 4 }}
                    resizeMode="contain"
                  />
                  <Text>Send To Bharat Connect</Text>
                </View>
              ),
              icon: "send-outline",
              onPress: () => handleTableAction("sendToBhartConnect", row),
            },
          ]
        : []),

      {
        label: "Download",
        icon: "download-outline",
        onPress: () => handleTableAction("download", row),
      },
      {
        label: "Copy",
        icon: "copy-outline",
        onPress: () => handleTableAction("copy", row),
      },
    ];
  }

  if (current_status === "SENT") {
    return [
      {
        label: "Download",
        icon: "download-outline",
        onPress: () => handleTableAction("download", row),
      },
      // {
      //   label: "Cancel",
      //   icon: "close-circle-outline",
      //   onPress: () => handleTableAction("cancel", row),
      // },
      {
        label: "Copy",
        icon: "copy-outline",
        onPress: () => handleTableAction("copy", row),
      },
      {
        label: "Acceptance Reminder",
        icon: "time-outline",
        onPress: () => handleTableAction("acceptanceReminder", row),
      },
    ];
  }

  if (current_status === "PAYMENT_REQUESTED") {
    return [
      {
        label: "Download",
        icon: "download-outline",
        onPress: () => handleTableAction("download", row),
      },
      // {
      //   label: "Cancel",
      //   icon: "close-circle-outline",
      //   onPress: () => handleTableAction("cancel", row),
      // },
      {
        label: "Copy",
        icon: "copy-outline",
        onPress: () => handleTableAction("copy", row),
      },
      {
        label: "Payment Reminder",
        icon: "time-outline",
        onPress: () => handleTableAction("paymentReminder", row),
      },
    ];
  }

  // ------------------ ACCEPTED ------------------
  if (
    current_status === "ACCEPTED" ||
    current_status === "PAYMENT_REQUESTED_REJECTED" ||
    current_status === "PAYMENT_REQUESTED_CANCELLED"
  ) {
    const actions = [
      {
        label: "Download",
        icon: "download-outline",
        onPress: () => handleTableAction("download", row),
      },
      {
        label: "Copy",
        icon: "copy-outline",
        onPress: () => handleTableAction("copy", row),
      },
      {
        label: "Request Payment",
        icon: "cash-outline",
        onPress: () => handleTableAction("requestPayment", row),
      },
      {
        label: "Record Manual Payment",
        icon: "create-outline",
        onPress: () => handleTableAction("manualPayment", row),
      },

      ...(financing_status !== "REQUESTED" && financing_status !== "APPROVED"
        ? [
            {
              label: "Mark Inovice Finance",
              icon: "briefcase-outline",
              onPress: () => handleTableAction("inoviceFinance", row),
            },
            {
              label: "Request Financing",
              icon: "business-outline",
              onPress: () => handleTableAction("requestFinancing", row),
            },
          ]
        : []),

      {
        label: "Close Invoice",
        icon: "close-outline",
        onPress: () => {},
      },
    ];

    return actions;
  }

  // ------------------ PARTIALLY PAID ------------------
  if (
    current_status === "PARTIALLY_PAID" ||
    current_status === "PARTIAL" ||
    current_status === "PARTIAL_PAID"
  ) {
    return [
      {
        label: "Download",
        icon: "download-outline",
        onPress: () => handleTableAction("download", row),
      },
      {
        label: "View Payment Receipts",
        icon: "receipt-outline",
        onPress: () => handleTableAction("viewReceipts", row),
      },
      {
        label: "Request Payment",
        icon: "cash-outline",
        onPress: () => handleTableAction("requestPayment", row),
      },
      {
        label: "Record Manual Payment",
        icon: "create-outline",
        onPress: () => handleTableAction("manualPayment", row),
      },

      {
        label: "Copy",
        icon: "copy-outline",
        onPress: () => handleTableAction("copy", row),
      },
      {
        label: "Close Invoice",
        icon: "close-outline",
        onPress: () => {
          {
          }
        },
      },
      // {
      //   label: "Cancel",
      //   icon: "close-circle-outline",
      //   onPress: () => handleTableAction("cancelRestricted", row),
      // },
    ];
  }

  // ------------------ PAID ------------------
  if (current_status === "PAID" || current_status === "CLOSED") {
    return [
      {
        label: "Download",
        icon: "download-outline",
        onPress: () => handleTableAction("download", row),
      },
      {
        label: "View Payment Receipts",
        icon: "receipt-outline",
        onPress: () => handleTableAction("viewReceipts", row),
      },
      {
        label: "Copy",
        icon: "copy-outline",
        onPress: () => handleTableAction("copy", row),
      },
      // {
      //   label: "Cancel",
      //   icon: "close-circle-outline",
      //   onPress: () => handleTableAction("cancelRestricted", row),
      // },
    ];
  }

  if (current_status === "CANCELLED" || current_status === "CLOSED") {
    return [
      {
        label: "Download",
        icon: "download-outline",
        onPress: () => handleTableAction("download", row),
      },
      // { label: "View Lifecycle", icon: "git-branch-outline", onPress: () => handleTableAction("lifecycle", row) },
      {
        label: "Copy",
        icon: "copy-outline",
        onPress: () => handleTableAction("copy", row),
      },
    ];
  }

  // ------------------ REJECTED ------------------
  if (current_status === "REJECTED") {
    return [
      {
        label: "Download",
        icon: "download-outline",
        onPress: () => handleTableAction("download", row),
      },

      {
        label: "Copy",
        icon: "copy-outline",
        onPress: () => handleTableAction("copy", row),
      },
    ];
  }

  // Revert

  if (current_status === "RETURNED") {
    return [
      {
        label: "Download",
        icon: "download-outline",
        onPress: () => handleTableAction("download", row),
      },
      {
        label: "Edit & Re-Publish",
        icon: "create-outline",
        onPress: () => handleTableAction("edit", row),
      },
      {
        label: "Copy",
        icon: "copy-outline",
        onPress: () => handleTableAction("copy", row),
      },
      // {
      //   label: "Cancel",
      //   icon: "close-circle-outline",
      //   onPress: () => handleTableAction("cancel", row),
      // },
    ];
  }

  return undefined;
};
