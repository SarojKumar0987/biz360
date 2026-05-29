import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

const Row = ({ label, value }: any) => (
  <View className="flex-row justify-between items-center py-3 gap-3 border-b border-gray-100 last:border-b-0">
    <View className="flex-row justify-between py-2 gap-3">
      <Text className="text-gray-600 text-sm">{label}</Text>
      <Text className="font-semibold text-gray-900 float-end">{value}</Text>
    </View>
  </View>
);

export default function LedgerSummaryCard() {
  return (
    <View className="bg-white rounded-2xl p-5 border border-gray-200">
      <Text className="text-lg font-bold text-purple-700 mb-4">
        Ledger Summary
      </Text>

      <Row label="Cash Ledger Balance" value="₹2,40,000" />
      <Row label="Bank Ledger Balance" value="₹6,40,000" />
      <Row label="Receivable Dues (Next 7 Days)" value="₹1,20,000" />
      <Row label="Payable Dues (Next 7 Days)" value="₹1,20,000" />

      <View className="flex-row gap-3 mt-6">
        <TouchableOpacity className="flex-1 bg-purple-600 py-4 rounded-xl">
          <Text className="text-white text-center font-semibold">
            View Ledger
          </Text>
        </TouchableOpacity>

        <TouchableOpacity className="flex-1 bg-purple-600 py-4 rounded-xl">
          <Text className="text-white text-center font-semibold">
            Record Payment
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
