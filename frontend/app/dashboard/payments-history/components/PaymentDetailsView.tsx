import React from "react";
import { ScrollView, Text, View } from "react-native";

import {
    CreditCard,
    FileText,
    Receipt,
    User
} from "lucide-react-native";

import IconTextButton from "@/components/custom/IconTextButton";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import { formatDateAndTime } from "@/utility/commonMethod";
import ModalHeader from "../../sales-invoices/components/modal/ModalHeader";

interface Props {
  data: any;
  onClose: () => void;
}

export default function PaymentDetailsView({ data, onClose }: Props) {
  const getStatusType = (status: string) => {
    if (status === "FAILED") return "error";
    if (status === "SUCCESS") return "success";
    if (status === "PENDING") return "warning";
    return "info";
  };

  return (
    <View className="flex-1 bg-white">
      {/* HEADER */}
      <ModalHeader title="Payment Details" onClose={onClose} />

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingVertical: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* STATUS */}
        <View className="flex-row justify-end gap-2 mb-5">
          {data?.request_status && (
            <StatusBadge
              message={data?.request_status}
              type={getStatusType(data?.request_status)}
            />
          )}

          <StatusBadge
            message={data?.payment_status}
            type={getStatusType(data?.payment_status)}
          />
        </View>

        {/* INVOICE CARD */}
        <View className="mb-5 bg-blue-50 border border-blue-100 rounded-2xl p-4 flex-row gap-3">
          <FileText size={20} color="#2563eb" />

          <View className="flex-1">
            <Text className="text-xs text-gray-500 mb-1">Invoice Number</Text>

            <Text className="text-lg font-semibold text-gray-900">
              {data?.sales_invoice_number || "-"}
            </Text>
          </View>
        </View>

        {/* PARTY CARD */}
        <View className="mb-5 bg-gray-50 rounded-2xl p-4 flex-row gap-3">
          <User size={20} color="#374151" />

          <View className="flex-1">
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Payer Details
            </Text>

            <Text className="font-medium text-gray-900">
              {data?.payer_name}
            </Text>

            <Text className="text-gray-500 text-xs mt-1">
              Type: {data?.payee_type}
            </Text>
          </View>
        </View>

        {/* PAYMENT INFO */}
        <View className="mb-5 bg-gray-50 rounded-2xl p-4 flex-row gap-3">
          <CreditCard size={20} color="#7c3aed" />

          <View className="flex-1">
            <Text className="text-sm font-semibold text-gray-700 mb-3">
              Payment Info
            </Text>

            {/* Amount */}
            <View className="flex-row justify-between items-center">
              <Text className="text-gray-500">Amount</Text>
              <Text className="text-lg font-bold text-gray-900">
                ₹ {data?.amount}
              </Text>
            </View>

            <View className="h-[1px] bg-gray-200 my-3" />

            {/* Mode */}
            <View className="flex-row justify-between items-center">
              <Text className="text-gray-500">Mode</Text>
              <Text className="text-gray-800">{data?.payment_mode}</Text>
            </View>

            {/* Date */}
            <View className="flex-row justify-between items-center mt-3">
              <Text className="text-gray-500">Date</Text>
              <Text className="text-gray-800">
                {formatDateAndTime(data?.payment_date)}
              </Text>
            </View>

            {/* Transaction Ref */}
            {data?.transaction_reference && (
              <View className="flex-row justify-between items-center mt-3">
                <Text className="text-gray-500">Txn Ref</Text>
                <Text className="text-gray-800">
                  {data?.transaction_reference}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* RECEIPT */}
        <View className="mb-5 bg-gray-50 rounded-2xl p-4 flex-row gap-3">
          <Receipt size={20} color="#2563eb" />

          <View className="flex-1">
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Receipt
            </Text>

            <Text className="font-medium text-gray-900">
              {data?.receipt_number || "-"}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* FOOTER */}
      <View className="px-4 py-3 border-t border-gray-200 bg-white">
        <IconTextButton title="Close" onPress={onClose} />
      </View>
    </View>
  );
}
