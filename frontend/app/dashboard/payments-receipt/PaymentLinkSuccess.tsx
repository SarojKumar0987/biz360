import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

const PaymentLinkSuccess = ({ amount, link, onEdit }: any) => {
  const [sendManual, setSendManual] = useState(true);

  return (
    <View className="items-center px-6 py-8">
      {/* Success Icon */}
      <View className="bg-green-500 w-20 h-20 rounded-full items-center justify-center mb-6">
        <Ionicons name="checkmark" size={40} color="#fff" />
      </View>

      {/* Title */}
      <Text className="text-xl font-semibold text-center text-gray-800">
        Payment Link Generation successful with Given Details
      </Text>

      {/* Amount */}
      <Text className="text-lg font-bold mt-4">Amount : ₹ {amount}</Text>

      {/* Payment Link Box */}
      <View className="w-full mt-5 flex-row items-center border border-gray-300 rounded-md overflow-hidden">
        <TextInput
          value={link}
          editable={false}
          className="flex-1 px-4 py-3 text-gray-700"
        />

        {/* Copy Button */}
        <Pressable className="px-3">
          <Ionicons name="copy-outline" size={22} color="#6b7280" />
        </Pressable>
      </View>

      {/* Checkbox */}
      <Pressable
        onPress={() => setSendManual(!sendManual)}
        className="flex-row items-center mt-3"
      >
        <Ionicons
          name={sendManual ? "checkbox" : "square-outline"}
          size={18}
          color="#6366f1"
        />

        <Text className="text-xs text-gray-500 ml-2 flex-1">
          Also send manual Payment details along with the link. If payment link
          fails it will help in manual payment
        </Text>
      </Pressable>

      {/* Buttons */}
      <View className="flex-col md:flex-row gap-3 mt-6 w-full">
        <Pressable className="flex-1 bg-indigo-600 py-3 rounded-md items-center">
          <Text className="text-white font-semibold">Request Payment</Text>
        </Pressable>

        <Pressable
          onPress={onEdit}
          className="flex-1 bg-red-500 py-3 rounded-md items-center"
        >
          <Text className="text-white font-semibold">Edit Payment Details</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default PaymentLinkSuccess;
