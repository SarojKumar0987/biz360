import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";

import {
  FileText,
  Landmark,
  MessageSquare,
  User,
  Wallet,
} from "lucide-react-native";

import IconTextButton from "@/components/custom/IconTextButton";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import ModalHeader from "../../sales-invoices/components/modal/ModalHeader";

interface Props {
  data: any;
  onClose: () => void;
  isSellerBusiness?: boolean;
}

export default function PaymentRequestView({
  data,
  onClose,
  isSellerBusiness = true,
}: Props) {
  const invoice = data?.sales_invoice;

  const seller = invoice?.seller_info;
  const buyer = invoice?.buyer_info;

  const bankDetails = data?.bank_details ? JSON.parse(data.bank_details) : null;

  const party = isSellerBusiness ? buyer : seller;

  const getStatusType = (status: string) => {
    if (status === "CANCELLED") return "error";
    if (status === "APPROVED" || status === "paid") return "success";
    if (status === "UNPAID" || status === "not_paid") return "error";
    return "info";
  };

  return (
    <View className="flex-1 bg-white">
      {/* HEADER */}
      <ModalHeader title="Payment Request Summary" onClose={onClose} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView
          className="flex-1 px-4"
          contentContainerStyle={{ paddingVertical: 16 }}
          showsVerticalScrollIndicator={false}
        >
          {/* STATUS */}
          <View className="flex-row justify-end gap-2 mb-5">
            <StatusBadge
              message={data?.request_status}
              type={getStatusType(data?.request_status)}
            />
            <StatusBadge
              message={data?.payment_status === "not_paid" ? "UNPAID" : "PAID"}
              type={getStatusType(
                data?.payment_status === "not_paid" ? "not_paid" : "paid",
              )}
            />
          </View>

          {/* INVOICE CARD */}
          <View className="mb-5 bg-blue-50 border border-blue-100 rounded-2xl p-4 flex-row gap-3">
            <FileText size={20} color="#2563eb" />

            <View className="flex-1">
              <Text className="text-xs text-gray-500 mb-1">Invoice Number</Text>

              <Text className="text-lg font-semibold text-gray-900">
                {invoice?.invoice_number || "-"}
              </Text>

              <Text className="text-gray-500 text-xs mt-2">
                Type: {invoice?.invoice_type}
              </Text>

              <Text className="text-gray-500 text-xs mt-1">
                Total: ₹ {invoice?.total_amount}
              </Text>
            </View>
          </View>

          {/* PARTY CARD */}
          <View className="mb-5 bg-gray-50 rounded-2xl p-4 flex-row gap-3">
            <User size={20} color="#374151" />

            <View className="flex-1">
              <Text className="text-sm font-semibold text-gray-700 mb-2">
                {isSellerBusiness ? "Buyer Details" : "Seller Details"}
              </Text>

              <Text className="font-medium text-gray-900">
                {party?.customer_name || party?.business_name}
              </Text>

              <Text className="text-gray-500 text-xs mt-1">
                GST: {party?.gstin || "-"}
              </Text>

              <Text className="text-gray-500 text-xs mt-1">
                Phone: {party?.phone || party?.contact?.phone || "-"}
              </Text>
            </View>
          </View>

          {/* BANK DETAILS */}
          {bankDetails && (
            <View className="mb-5 bg-gray-50 rounded-2xl p-4 flex-row gap-3">
              <Landmark size={20} color="#374151" />

              <View className="flex-1">
                <Text className="text-sm font-semibold text-gray-700 mb-2">
                  Bank Details
                </Text>

                <Text className="text-gray-600 text-sm">
                  {bankDetails.bank_name}
                </Text>

                <Text className="text-gray-500 text-xs mt-1">
                  A/C: {bankDetails.account_number}
                </Text>

                <Text className="text-gray-500 text-xs mt-1">
                  IFSC: {bankDetails.ifsc}
                </Text>
              </View>
            </View>
          )}

          {/* AMOUNT SUMMARY */}
          <View className="mb-5 bg-gray-50 rounded-2xl p-4 flex-row gap-3">
            <Wallet size={20} color="#16a34a" />

            <View className="flex-1">
              <Text className="text-sm font-semibold text-gray-700 mb-3">
                Amount Summary
              </Text>

              <View className="flex-row justify-between">
                <Text className="text-gray-500">Requested</Text>
                <Text className="text-lg font-bold text-gray-900">
                  ₹ {data?.request_amount}
                </Text>
              </View>

              <View className="h-[1px] bg-gray-200 my-3" />

              <View className="flex-row justify-between">
                <Text className="text-gray-500">Due</Text>
                <Text className="font-semibold text-gray-800">
                  ₹ {data?.due_amount}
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
                  <Text className="text-gray-700 leading-5">
                    {data?.remarks}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* FOOTER */}
        <View className="px-4 py-3 border-t border-gray-200 bg-white">
          <IconTextButton title="Close" onPress={onClose} />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
