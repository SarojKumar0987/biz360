import React from "react";
import { Text, View } from "react-native";

type StatCardProps = {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  change: string;
  changeType: "up" | "down";
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  change,
  changeType,
}) => {
  return (
    <View className="bg-white rounded-2xl p-5 w-full shadow-md border border-gray-100">
      <Text className="text-gray-500 text-xs mb-1">{label}</Text>

      <View className="flex-row justify-between items-center">
        <Text className="text-3xl font-bold text-gray-900">{value}</Text>
        {icon && <View>{icon}</View>}
      </View>

      <Text
        className={`mt-2 text-xs font-semibold ${
          changeType === "up" ? "text-green-600" : "text-red-600"
        }`}
      >
        {changeType === "up" ? "▲" : "▼"} {change} Since last month
      </Text>
    </View>
  );
};
