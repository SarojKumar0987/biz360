import React from "react";
import { ScrollView, Text, View } from "react-native";

import IconTextButton from "@/components/custom/IconTextButton";
import { formatDateAndTime } from "@/utility/commonMethod";
import ModalHeader from "../../sales-invoices/components/modal/ModalHeader";

interface Props {
  data: any;
  onClose: () => void;
  fromPage?: string;
}

export default function ExternalFinanceDetailsView({
  data,
  onClose,
  fromPage,
}: Props) {
  const getStatusType = (status: string) => {
    if (status === "FAILED") return "error";
    if (status === "SUCCESS") return "success";
    if (status === "PENDING") return "warning";
    return "info";
  };

  return (
    <View className="flex-1 bg-white">
      {/* HEADER */}
      <ModalHeader title="Finance Details" onClose={onClose} />

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingVertical: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-3">
          {/*  STATUS */}

          {/*  FINANCE DETAILS */}
          <View className="bg-gray-50 p-4 rounded-2xl gap-4">
            <Text className="text-base font-semibold">Finance Details</Text>

            <View className="flex-row justify-between">
              <View className="w-[48%]">
                <Text className="text-gray-500 text-xs">Amount</Text>
                <Text>
                  ₹{" "}
                  {fromPage && fromPage === "internal_finance"
                    ? data?.requested_amount || 0
                    : data?.financed_amount || 0}
                </Text>
              </View>
              {fromPage && fromPage !== "internal_finance" && (
                <View className="w-[48%]">
                  <Text className="text-gray-500 text-xs">Interest</Text>
                  <Text>{data?.interest_rate || 0}%</Text>
                </View>
              )}
            </View>

            <View className="flex-row justify-between">
              <View className="w-[48%]">
                <Text className="text-gray-500 text-xs">Tenure</Text>
                <Text>{data?.tenure_days || 0} Days</Text>
              </View>
            </View>
          </View>

          {/*  LENDER DETAILS */}
          {fromPage && fromPage !== "internal_finance" && (
            <View className="bg-gray-50 p-4 rounded-2xl gap-4">
              <Text className="text-base font-semibold">Lender Details</Text>

              <View className="flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="text-gray-500 text-xs">Name</Text>
                  <Text>
                    {data?.lender_bank_details?.custom_lender_name || "-"}
                  </Text>
                </View>

                <View className="w-[48%]">
                  <Text className="text-gray-500 text-xs">Bank</Text>
                  <Text>{data?.lender_bank_details?.bank_name || "-"}</Text>
                </View>
              </View>

              <View className="flex-row justify-between">
                <View className="w-[48%]">
                  <Text className="text-gray-500 text-xs">Account No</Text>
                  <Text>{data?.lender_bank_details?.account_no || "-"}</Text>
                </View>

                <View className="w-[48%]">
                  <Text className="text-gray-500 text-xs">IFSC</Text>
                  <Text>{data?.lender_bank_details?.ifsc || "-"}</Text>
                </View>
              </View>
            </View>
          )}

          {/* INVOICE DETAILS */}
          <View className="bg-gray-50 p-4 rounded-2xl gap-4">
            <Text className="text-base font-semibold">Invoice Details</Text>

            <View className="flex-row justify-between">
              <View className="w-[48%]">
                <Text className="text-gray-500 text-xs">Invoice No</Text>
                <Text>{data?.invoice?.invoice_number || "-"}</Text>
              </View>

              <View className="w-[48%]">
                <Text className="text-gray-500 text-xs">Total</Text>
                <Text>
                  ₹ {Number(data?.invoice?.total_amount || 0).toFixed(2)}
                </Text>
              </View>
            </View>

            <View className="flex-row justify-between">
              <View className="w-[48%]">
                <Text className="text-gray-500 text-xs">Invoice Date</Text>
                <Text>
                  {data?.invoice?.invoice_date
                    ? formatDateAndTime(data?.invoice?.invoice_date)
                    : "-"}
                </Text>
              </View>

              <View className="w-[48%]">
                <Text className="text-gray-500 text-xs">Due Date</Text>
                <Text>
                  {data?.invoice?.due_date
                    ? formatDateAndTime(data?.invoice?.due_date)
                    : "-"}
                </Text>
              </View>
            </View>
          </View>

          {/*  BUSINESS DETAILS */}
          <View className="bg-gray-50 p-4 rounded-2xl gap-4">
            <Text className="text-base font-semibold">Business Details</Text>

            <View className="flex-row justify-between">
              <View className="w-[48%]">
                <Text className="text-gray-500 text-xs">Name</Text>
                <Text>{data?.business_name || "-"}</Text>
              </View>

              <View className="w-[48%]">
                <Text className="text-gray-500 text-xs">GST</Text>
                <Text>{data?.gstin || "-"}</Text>
              </View>
            </View>

            <View className="flex-row justify-between">
              <View className="w-[48%]">
                <Text className="text-gray-500 text-xs">Requested By</Text>
                <Text>{data?.requested_by || "-"}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* FOOTER */}
      <View className="px-4 py-3 flex-row justify-end  border-t border-gray-200 bg-white">
        <IconTextButton title="Close" onPress={onClose} bgColor="bg-red-500" />
      </View>
    </View>
  );
}
