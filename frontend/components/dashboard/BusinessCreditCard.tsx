import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export default function BusinessCreditCard() {
  return (
    <View className="bg-gray-100 rounded-2xl p-6 h-full justify-between">
      <View>
        <Text className="text-lg font-bold text-gray-900 mb-3">
          Access Instant Business Credit
        </Text>

        <Text className="text-gray-700 font-medium mb-1">
          BNPL | Invoice Financing | WC
        </Text>

        <Text className="text-gray-500 text-sm mt-2">
          Know your In-Principal Limit
        </Text>
      </View>

      <TouchableOpacity className="bg-purple-600 py-3 rounded-xl mt-6">
        <Text className="text-white text-center font-semibold">
          Calculate Now
        </Text>
      </TouchableOpacity>
    </View>
  );
}
