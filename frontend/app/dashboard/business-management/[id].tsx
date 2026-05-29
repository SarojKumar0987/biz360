import ScreenLoader from "@/components/custom/ScreenLoader";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import { router, useLocalSearchParams } from "expo-router";
import { Building2, CreditCard, MapPin, User } from "lucide-react-native";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import PageHeader from "../components/PageHeader";
import { useBusinessDetails } from "./services/useBusinessDetails";

export default function BusinessDetailsScreen() {
  const { id } = useLocalSearchParams();

  const { data, isLoading } = useBusinessDetails(id as string);

  const address =
    typeof data?.primary_address === "string"
      ? JSON.parse(data.primary_address || "{}")
      : data?.primary_address || null;

  return (
    <View className="flex-1 bg-gray-50">
      {/* HEADER */}
      <ScreenLoader visible={isLoading} text="Please wait..." />
      <PageHeader
        title="Business Details"
        subtitle={`Dashboard / Business / ${id}`}
        showBackButton
        onBackPress={() => router.back()}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <View className="px-4">
          {/* BUSINESS CARD (FULL WIDTH) */}
          <View className="w-full mb-4 bg-blue-50 border border-blue-100 rounded-2xl p-4 flex-row gap-3">
            <Building2 size={20} color="#2563eb" />
            <View className="flex-1">
              <Text className="text-xs text-gray-500">Business Name</Text>
              <Text className="text-lg font-semibold text-gray-900">
                {data?.business_name}
              </Text>
              <Text className="text-gray-500 text-xs mt-1">
                GSTIN: {data?.gstin}
              </Text>
            </View>
          </View>

          {/* GRID START (2 per row) */}
          <View className="flex-row flex-wrap justify-between">
            {/* OWNER */}
            <View className="w-[48%] mb-4 bg-gray-50 rounded-2xl p-4 flex-row gap-3">
              <User size={20} color="#374151" />
              <View className="flex-1">
                <Text className="text-sm font-semibold text-gray-700 mb-2">
                  Owner Details
                </Text>
                <Text className="text-gray-900">
                  Email: {data?.primary_email}
                </Text>
                <Text className="text-gray-500 text-xs mt-1">
                  Mobile: {data?.bank_linked_mobile}
                </Text>
              </View>
            </View>

            {/* ADDRESS */}
            {address && (
              <View className="w-[48%] mb-4 bg-gray-50 rounded-2xl p-4 flex-row gap-3">
                <MapPin size={20} color="#16a34a" />
                <View className="flex-1">
                  <Text className="text-sm font-semibold text-gray-700 mb-2">
                    Address
                  </Text>
                  <Text className="text-gray-800">
                    {address.address_line_1}, {address.address_line_2}
                  </Text>
                  <Text className="text-gray-800">
                    {address.city}, {address.state} - {address.pin_code}
                  </Text>
                </View>
              </View>
            )}

            {/* BANK */}
            <View className="w-[48%] mb-4 bg-gray-50 rounded-2xl p-4 flex-row gap-3">
              <CreditCard size={20} color="#7c3aed" />
              <View className="flex-1">
                <Text className="text-sm font-semibold text-gray-700 mb-3">
                  Bank Details
                </Text>

                <Text className="text-gray-800">
                  Bank: {data?.primary_bank_name}
                </Text>

                <Text className="text-gray-800 mt-1">
                  A/C: {data?.primary_bank_account_no}
                </Text>

                <Text className="text-gray-800 mt-1">
                  IFSC: {data?.primary_bank_ifsc}
                </Text>
              </View>
            </View>

            {/* STATUS */}
            <View className="w-[48%] mb-4 bg-gray-50 rounded-2xl p-4">
              <Text className="text-sm font-semibold text-gray-700 ">
                Status
              </Text>

              <Text className="text-gray-900">
                Profile Status:{"    "}
                <StatusBadge
                  status={data?.profile_status == "active" ? "PAID" : "UNPAID"}
                  message={data?.profile_status}
                />
              </Text>

              <Text className="text-gray-900 mt-1">
                Business Verified:{"    "}
                <StatusBadge
                  status={data?.verified ? "PAID" : "UNPAID"}
                  message={data?.verified ? "Verified" : "Unverified"}
                />
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
