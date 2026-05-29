import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface RowProps {
  label: string;
  value: string | number;
}

const Row = ({ label, value }: RowProps) => (
  <View className="flex-row justify-between py-2 border-b border-gray-100">
    <Text className="text-gray-600 text-sm">{label}</Text>
    <Text className="font-semibold text-gray-900">{value}</Text>
  </View>
);

interface Props {
  title: string;
  rows: RowProps[];
}

export default function SummaryRowCard({ title, rows }: Props) {
  return (
    <View className="bg-white rounded-2xl p-5 border border-gray-200 h-full">
      <View className="flex-row justify-between items-center mb-3">
        <Text className="text-base font-bold text-purple-700">{title}</Text>
        <TouchableOpacity>
          <Text className="text-xs text-green-600 font-medium">View All</Text>
        </TouchableOpacity>
      </View>

      {rows.map((row, index) => (
        <Row key={index} label={row.label} value={row.value} />
      ))}
    </View>
  );
}
