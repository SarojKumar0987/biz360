import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Dimensions, Text, View } from "react-native";

const { width } = Dimensions.get("window");

let cardWidth = width - 150; // mobile default

if (width >= 1024) {
  // Laptop/Desktop
  cardWidth = (width - 32 - 160) / 4;
} else if (width >= 768) {
  // Tablet
  cardWidth = (width - 32 - 40) / 3;
}

const snapshotData = [
  {
    title: "Active Orders",
    value: "05",
    percentage: "25%",
    type: "down",
    icon: <Ionicons name="bag-handle-outline" size={28} color="#6C5CE7" />,
  },
  {
    title: "Delivered Orders",
    value: "10",
    percentage: "25%",
    type: "up",
    icon: <Ionicons name="cube-outline" size={28} color="#E84393" />,
  },
  {
    title: "Avg. Delivery Time",
    value: "2.9 Days",
    percentage: "25%",
    type: "down",
    icon: <Ionicons name="time-outline" size={28} color="#E74C3C" />,
  },
  {
    title: "Return & Dispute",
    value: "02",
    percentage: "25%",
    type: "down",
    icon: <Ionicons name="alert-circle-outline" size={28} color="#8E44AD" />,
  },
  {
    title: "Wishlist Items",
    value: "300",
    percentage: "25%",
    type: "up",
    icon: <Ionicons name="heart-outline" size={28} color="#E74C3C" />,
  },
  {
    title: "Seller Followed",
    value: "100",
    percentage: "25%",
    type: "up",
    icon: <Ionicons name="people-outline" size={28} color="#27AE60" />,
  },
  {
    title: "Total Spend",
    value: "₹1,08,200",
    percentage: "25%",
    type: "down",
    icon: <Ionicons name="wallet-outline" size={28} color="#F1C40F" />,
  },
  {
    title: "Total Saving",
    value: "₹22,800",
    percentage: "25%",
    type: "up",
    icon: <Ionicons name="cash-outline" size={28} color="#2980B9" />,
  },
];

const BuyerSnapshot = () => {
  return (
    <View className="w-full px-4 py-4">
      <Text className="text-xl font-bold mb-4">Buyer Snapshot</Text>

      <View
        className="flex-row flex-wrap"
        style={{ columnGap: 20, rowGap: 20 }}
      >
        {snapshotData.map((item, index) => (
          <View
            key={index}
            style={{
              width: cardWidth,
              padding: 16,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: "#E5E7EB",
              backgroundColor: "white",
              shadowColor: "#000",
              shadowOpacity: 0.06,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: 2 },
            }}
          >
            {/* Icon */}
            <View className="items-end mb-1">{item.icon}</View>

            <Text className="text-gray-700 text-base font-medium">
              {item.title}
            </Text>

            <Text className="text-2xl font-bold text-black mt-1">
              {item.value}
            </Text>

            {/* % badge */}
            <View
              className={`mt-2 px-2 py-1 rounded-full w-fit ${
                item.type === "up" ? "bg-green-100" : "bg-red-100"
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  item.type === "up" ? "text-green-600" : "text-red-600"
                }`}
              >
                {item.type === "up" ? "↑" : "↓"} {item.percentage}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default BuyerSnapshot;
