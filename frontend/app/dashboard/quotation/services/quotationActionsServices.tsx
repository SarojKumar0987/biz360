import bharatConnectLogo from "@/assets/images/bharat-connect/bharat-connect-logo.png";
import { Image, Text, View } from "react-native";

export const getQuotationActions = (
  row: any,
  handleQuotationTableAction: (type: string, row: any) => void
) => {
  const { quotation_status } = row;

  // ------------------ DRAFT ------------------
  if (quotation_status === "DRAFT" || quotation_status === "NEGOTIATION") {
    return [
      {
        label: "View",
        icon: "eye-outline",
        onPress: () => handleQuotationTableAction("view", row),
      },
      {
        label: "Edit",
        icon: "create-outline",
        onPress: () => handleQuotationTableAction("edit", row),
      },
      {
        label: "Delete",
        icon: "trash-outline",
        onPress: () => handleQuotationTableAction("delete", row),
      },
    ];
  }

  // ------------------ PUBLISHED ------------------
  if (quotation_status === "PUBLISHED") {
    return [
      {
        label: (
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Image
              source={bharatConnectLogo}
              style={{ width: 13, height: 13, marginRight: 4 }}
              resizeMode="contain"
            />
            <Text>Send</Text>
          </View>
        ),
        icon: "send-outline",
        onPress: () => handleQuotationTableAction("send", row),
      },
      {
        label: "View",
        icon: "eye-outline",
        onPress: () => handleQuotationTableAction("view", row),
      },
      {
        label: "Edit",
        icon: "create-outline",
        onPress: () => handleQuotationTableAction("edit", row),
      },
      {
        label: "Download",
        icon: "download-outline",
        onPress: () => handleQuotationTableAction("download", row),
      },
      {
        label: "Download Proforma",
        icon: "download-outline",
        onPress: () => handleQuotationTableAction("proforma", row),
      },
      {
        label: "Delete",
        icon: "trash-outline",
        onPress: () => handleQuotationTableAction("delete", row),
      },
    ];
  }

  // ------------------ SENT ------------------
  if (quotation_status === "SENT" || quotation_status === "ACCEPTED") {
    return [
      {
        label: "View",
        icon: "eye-outline",
        onPress: () => handleQuotationTableAction("view", row),
      },
      {
        label: "Download",
        icon: "download-outline",
        onPress: () => handleQuotationTableAction("download", row),
      },
      {
        label: "Download Proforma",
        icon: "download-outline",
        onPress: () => handleQuotationTableAction("proforma", row),
      },
      {
        label: "Send Reminder",
        icon: "time-outline",
        onPress: () => handleQuotationTableAction("sendReminder", row),
      },
    ];
  }
  // ------------------ REJECTED ------------------
  if (quotation_status === "REJECTED" || quotation_status === "RECEIVED") {
    return [
      {
        label: "View",
        icon: "eye-outline",
        onPress: () => handleQuotationTableAction("view", row),
      },
      {
        label: "Download",
        icon: "download-outline",
        onPress: () => handleQuotationTableAction("download", row),
      },
      {
        label: "Download Proforma",
        icon: "download-outline",
        onPress: () => handleQuotationTableAction("proforma", row),
      },
    ];
  }

  return [];
};