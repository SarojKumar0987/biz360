import React from "react";
import { ScrollView, Text, View } from "react-native";

import { MessageSquare, Receipt, Wallet } from "lucide-react-native";

import IconTextButton from "@/components/custom/IconTextButton";
import { formatDateAndTime } from "@/utility/commonMethod";
import ModalHeader from "../../sales-invoices/components/modal/ModalHeader";

interface Props {
  data: any;
  onClose: () => void;
}

export default function ReceiptDetailsView({ data, onClose }: Props) {
  return (
    <View className="flex-1 bg-white">
      {/* HEADER */}
      <ModalHeader title="Receipt Details" onClose={onClose} />

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingVertical: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* RECEIPT CARD */}
        <View className="mb-5 bg-blue-50 border border-blue-100 rounded-2xl p-4 flex-row gap-3">
          <Receipt size={20} color="#2563eb" />

          <View className="flex-1">
            <Text className="text-xs text-gray-500 mb-1">Receipt Number</Text>

            <Text className="text-lg font-semibold text-gray-900">
              {data?.receipt_number || "-"}
            </Text>
          </View>
        </View>

        {/* AMOUNT CARD */}
        <View className="mb-5 bg-gray-50 rounded-2xl p-4 flex-row gap-3">
          <Wallet size={20} color="#16a34a" />

          <View className="flex-1">
            <Text className="text-sm font-semibold text-gray-700 mb-3">
              Amount Details
            </Text>

            <View className="flex-row justify-between items-center">
              <Text className="text-gray-500">Amount</Text>

              <Text className="text-lg font-bold text-gray-900">
                ₹ {data?.receipt_amount}
              </Text>
            </View>

            <View className="h-[1px] bg-gray-200 my-3" />

            <View className="flex-row justify-between items-center">
              <Text className="text-gray-500">Date</Text>

              <Text className="text-gray-800">
                {formatDateAndTime(data?.receipt_date)}
              </Text>
            </View>
          </View>
        </View>

        {/* REMARKS */}
        {data?.remarks && (
          <View className="mb-5 flex-row gap-3">
            <MessageSquare size={20} color="#6b7280" />

            <View className="flex-1">
              <Text className="text-sm font-semibold text-gray-700 mb-2">
                Remarks
              </Text>

              <View className="bg-gray-50 p-4 rounded-2xl">
                <Text className="text-gray-700 leading-5">{data?.remarks}</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* FOOTER */}
      <View className="px-4 py-3 border-t border-gray-200 bg-white">
        <IconTextButton title="Close" onPress={onClose} />
      </View>
    </View>
  );
}
