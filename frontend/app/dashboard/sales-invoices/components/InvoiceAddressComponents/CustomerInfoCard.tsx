import bharatConnectLogo from "@/assets/images/bharat-connect/bharat-connect-logo.png";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

type CustomerInfoCardProps = {
  customer: any;
  clickOnEdit: () => void;
};

export const InfoRow = ({
  label,
  value,
  isB2B,
}: {
  label: string;
  value: string;
  isB2B?: boolean;
}) => {
  return (
    <View className="mb-2 w-full flex flex-row md:w-1/2">
      <Text className="text-xs text-gray-500">{label} : </Text>
      <View className="flex-row items-center">
        {label === "B2B ID" && isB2B && (
          <Image
            source={bharatConnectLogo}
            style={{ width: 12, height: 12, marginRight: 4 }}
            resizeMode="contain"
          />
        )}
        <Text className="text-sm font-medium text-gray-900">{value}</Text>
      </View>
    </View>
  );
};

const CustomerInfoCard = ({ customer, clickOnEdit }: CustomerInfoCardProps) => {
  const address = customer.addresses?.[0] || {};

  return (
    <View className="w-full mt-3">
      {/* Header */}
      <View className="flex-row items-center gap-3 mb-4">
        <Text className="text-xl font-semibold text-indigo-600">
          Existing Customer Information
        </Text>

        <TouchableOpacity onPress={() => clickOnEdit()}>
          <Ionicons name="create-outline" size={22} color="#7e22ce" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View className="flex-row flex-wrap">
        <InfoRow label="Name" value={customer.customer_name || "-"} />
        <InfoRow label="GSTIN" value={customer.gstin || "-"} />

        <InfoRow
          label="Place of Supply"
          value={address.state ? `${address.state} (${address.state})` : "-"}
        />

        <InfoRow label="Contact" value={customer.phone || "-"} />
        <InfoRow label="Email" value={customer.email || "-"} />
        <InfoRow
          label="B2B ID"
          value={customer.bharat_connect_b2b_id || "-"}
          isB2B={!!customer.bharat_connect_b2b_id}
        />
      </View>
    </View>
  );
};

export default CustomerInfoCard;
