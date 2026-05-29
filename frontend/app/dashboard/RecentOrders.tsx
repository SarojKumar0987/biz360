import React from "react";
import { Dimensions, Text, TouchableOpacity, View } from "react-native";

const orders = [
  {
    id: "BH2023001",
    product: "Industrial Safety Gloves",
    qty: "100",
    amount: "₹49,900",
    status: "Delivered",
  },
  {
    id: "BH2023002",
    product: "Cordless Impact Drill",
    qty: "5",
    amount: "₹42,500",
    status: "Processing",
  },
  {
    id: "BH2023003",
    product: "Digital Measuring Calipers",
    qty: "20",
    amount: "₹25,000",
    status: "Shipped",
  },
  {
    id: "BH2023004",
    product: "Auto-Darkening Welding Mask",
    qty: "15",
    amount: "₹55,500",
    status: "Delivered",
  },
  {
    id: "BH2023005",
    product: "Electric Chainsaw",
    qty: "3",
    amount: "₹20,700",
    status: "Cancelled",
  },
];

const getStatusColor = (status: string) => {
  switch (status) {
    case "Delivered":
      return "#6D28D9";
    case "Processing":
      return "#9CA3AF";
    case "Shipped":
      return "#3B82F6";
    case "Cancelled":
      return "#EF4444";
    default:
      return "#6B7280";
  }
};

export default function RecentOrders() {
  const { width } = Dimensions.get("window");
  const isMobile = width < 768;

  return (
    <View
      style={{ backgroundColor: "white", padding: 16, borderRadius: 14 }}
      className="mb-4"
    >
      <View className="flex-row justify-between mb-5">
        <Text style={{ fontSize: 20, fontWeight: "700" }}>Recent Orders</Text>
        <Text style={{ color: "#6D28D9", fontWeight: "600" }}>View all</Text>
      </View>

      {/* ---------------------- DESKTOP TABLE VIEW ---------------------- */}
      {!isMobile && (
        <View style={{ width: "100%" }}>
          {/* Header */}
          <View
            style={{
              flexDirection: "row",
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderColor: "#E5E7EB",
            }}
          >
            <Text style={{ flex: 1, minWidth: 120, fontWeight: "600" }}>
              Order ID
            </Text>
            <Text style={{ flex: 2, minWidth: 200, fontWeight: "600" }}>
              Product
            </Text>
            <Text style={{ flex: 1, minWidth: 60, fontWeight: "600" }}>
              Qty
            </Text>
            <Text style={{ flex: 1, minWidth: 120, fontWeight: "600" }}>
              Amount
            </Text>
            <Text style={{ flex: 1, minWidth: 120, fontWeight: "600" }}>
              Status
            </Text>
            <Text style={{ flex: 1, minWidth: 120, fontWeight: "600" }}>
              Action
            </Text>
          </View>

          {/* Rows */}
          {orders.map((item, index) => (
            <View
              key={index}
              style={{
                flexDirection: "row",
                paddingVertical: 16,
                borderBottomWidth: 1,
                borderColor: "#F1F1F1",
                alignItems: "center",
              }}
            >
              <Text style={{ flex: 1, minWidth: 120 }}>{item.id}</Text>

              <Text style={{ flex: 2, minWidth: 200 }}>{item.product}</Text>

              <Text style={{ flex: 1, minWidth: 60 }}>{item.qty}</Text>

              <Text style={{ flex: 1, minWidth: 120 }}>{item.amount}</Text>

              {/* STATUS COLUMN (Fixed) */}
              <View style={{ flex: 1, minWidth: 120 }}>
                <View
                  style={{
                    backgroundColor: getStatusColor(item.status),
                    paddingVertical: 6,
                    paddingHorizontal: 12,
                    borderRadius: 12,
                    alignSelf: "flex-start",
                  }}
                >
                  <Text style={{ color: "white", textAlign: "center" }}>
                    {item.status}
                  </Text>
                </View>
              </View>

              {/* ACTION */}
              <View style={{ flex: 1, minWidth: 120 }}>
                <Text style={{ color: "#6D28D9", fontWeight: "600" }}>
                  View Details
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* ---------------------- MOBILE CARD VIEW ---------------------- */}
      {isMobile && (
        <View style={{ gap: 14 }}>
          {orders.map((item, index) => (
            <View
              key={index}
              style={{
                backgroundColor: "#F9FAFB",
                padding: 16,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: "#E5E7EB",
              }}
            >
              <Text style={{ fontWeight: "700", fontSize: 16 }}>
                {item.product}
              </Text>

              <View style={{ marginTop: 8 }}>
                <Text>Order ID: {item.id}</Text>
                <Text>Qty: {item.qty}</Text>
                <Text>Amount: {item.amount}</Text>

                <View
                  style={{
                    backgroundColor: getStatusColor(item.status),
                    paddingVertical: 5,
                    paddingHorizontal: 14,
                    borderRadius: 12,
                    alignSelf: "flex-start",
                    marginTop: 8,
                  }}
                >
                  <Text style={{ color: "white" }}>{item.status}</Text>
                </View>
              </View>

              {/* ACTION BUTTONS */}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginTop: 12,
                }}
              >
                <TouchableOpacity>
                  <Text style={{ color: "#6D28D9", fontWeight: "600" }}>
                    View Details
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity>
                  <Text style={{ color: "red", fontWeight: "600" }}>
                    Cancel/Help
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
