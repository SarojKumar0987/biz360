import React from "react";
import { Dimensions, View } from "react-native";
import LedgerSummaryCard from "./LedgerSummaryCard";
import NotificationAlertsCard from "./NotificationAlertsCard";

export default function LedgerSummaryWithAlerts() {
  const { width } = Dimensions.get("window");
  const isMobile = width < 768;

  return (
    <View
      style={{
        flexDirection: isMobile ? "column" : "row",
        width: "100%",
        marginBottom: 6,
      }}
    >
      {/* Ledger Summary */}
      <View
        style={{
          width: isMobile ? "100%" : "40%",
          marginBottom: isMobile ? 16 : 0,
          marginRight: isMobile ? 0 : 16,
        }}
      >
        <LedgerSummaryCard />
      </View>

      {/* Notification Alerts */}
      <View
        style={{
          width: isMobile ? "100%" : "58.7%",
        }}
      >
        <NotificationAlertsCard />
      </View>
    </View>
  );
}
