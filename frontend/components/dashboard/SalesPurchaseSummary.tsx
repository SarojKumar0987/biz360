import React from "react";
import { Dimensions, View } from "react-native";
import BusinessCreditCard from "./BusinessCreditCard";
import SummaryRowCard from "./SummaryRowCard";

export default function SalesPurchaseSummary() {
  const { width } = Dimensions.get("window");
  const isMobile = width < 768;

  return (
    <View
      style={{
        flexDirection: isMobile ? "column" : "row",
        width: "100%",
        marginBottom: 16,
      }}
    >
      {/* Sales Summary */}
      <View
        style={{
          width: isMobile ? "100%" : "30%",
          marginBottom: isMobile ? 16 : 0,
          marginRight: isMobile ? 0 : 16,
        }}
      >
        <SummaryRowCard
          title="Sales Summary"
          rows={[
            { label: "Sales Invoices Issued", value: 18 },
            { label: "Sales Value", value: "₹22,40,000" },
            { label: "Payments Received", value: "₹16,20,000" },
          ]}
        />
      </View>

      {/* Purchase Summary */}
      <View
        style={{
          width: isMobile ? "100%" : "29.5%",
          marginBottom: isMobile ? 16 : 0,
          marginRight: isMobile ? 0 : 16,
        }}
      >
        <SummaryRowCard
          title="Purchase Summary"
          rows={[
            { label: "Purchase Invoices", value: 11 },
            { label: "Purchase Value", value: "₹22,40,000" },
            { label: "Payments Made", value: "₹16,20,000" },
          ]}
        />
      </View>

      {/* Credit Card */}
      <View style={{ width: isMobile ? "100%" : "40%" }}>
        <BusinessCreditCard />
      </View>
    </View>
  );
}
