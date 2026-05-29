import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

const alerts = [
  {
    id: 1,
    icon: "card-outline",
    color: "#4F46E5",
    title: "Credit available for your business",
    desc: "You're pre-qualified for ₹25,00,000 in-principle credit limit.",
  },
  {
    id: 2,
    icon: "checkmark-circle-outline",
    color: "#22C55E",
    title: "Payment received",
    desc: "₹1,20,000 credited against Invoice #INV-1045.",
  },
  {
    id: 3,
    icon: "alert-circle-outline",
    color: "#EF4444",
    title: "Invoice overdue",
    desc: "Invoice #INV-1023 is overdue by 7 days.",
  },
  {
    id: 4,
    icon: "document-text-outline",
    color: "#F59E0B",
    title: "New RFQ received",
    desc: "Quote requested for 1,000 units – Cotton Fabric.",
  },
  {
    id: 5,
    icon: "thumbs-up-outline",
    color: "#16A34A",
    title: "Bid accepted",
    desc: "Your bid worth ₹4.8 lakh has been approved.",
  },
];

export default function NotificationAlertsCard() {
  return (
    <View className="bg-white rounded-2xl p-5 border border-gray-200">
      <View className="flex-row justify-between items-center mb-3">
        <Text className="text-lg font-bold text-purple-700">
          Notification & Alerts
        </Text>
        <TouchableOpacity>
          <Text className="text-green-600 font-semibold text-sm">View All</Text>
        </TouchableOpacity>
      </View>

      {alerts.map((item) => (
        <View
          key={item.id}
          className="flex-row gap-3 py-3 border-b border-gray-100 last:border-b-0"
        >
          <Ionicons name={item.icon as any} size={22} color={item.color} />

          <View className="flex-1">
            <Text className="font-semibold text-gray-900 text-sm">
              {item.title}
            </Text>
            <Text className="text-gray-500 text-xs mt-1">{item.desc}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}
