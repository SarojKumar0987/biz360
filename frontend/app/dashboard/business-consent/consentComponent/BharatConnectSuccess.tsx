import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";

interface Props {
  logo: any;
  businessName?: string;
  gstin?: string;
  mobile?: string;
  bank?: string;
  b2bId?: string;
  onStart?: () => void;
  onKnowMore?: () => void;
}

const BharatConnectSuccess: React.FC<Props> = ({
  logo,
  businessName = "ABC Traders Pvt. Ltd.",
  gstin = "27AAECA1234F1Z5",
  mobile = "+91-98XXXXXX21",
  bank = "HDFC Bank - ****4521",
  b2bId = "BCBID-XXXX-1234",
  onStart,
  onKnowMore,
}) => {
  return (
    <View className="bg-white border border-gray-200 rounded-xl p-6 mt-8">

      {/* SUCCESS TITLE */}
      <Text className="text-green-600 text-lg font-bold mb-4">
        Congrats !! Your onboarding with Bharat Connect for business is Successful
      </Text>

      {/* DESCRIPTION */}
      <Text className="text-gray-700 mb-2">
        <Text className="text-blue-600 font-semibold">
          Your Bharat Connect B2B ID: {b2bId}
        </Text>{" "}
        (This is your unique business identity on Bharat Connect)
      </Text>

      <Text className="text-gray-600 mb-6">
        Your business identity has been successfully verified on Bharat
        Connect for business. You can now use your Bharat Connect B2B ID to access verified
        B2B payments, bill fetch, and connected business services securely.
      </Text>

      {/* MAIN CONTENT */}
      <View className="flex-row justify-between">

        {/* LEFT CONTENT */}
        <View className="flex-1 pr-6">

          {/* VERIFIED DETAILS */}
          <Text className="font-semibold text-gray-800 mb-3">
            📄 Verified Business Details
          </Text>

          <Text className="text-gray-700 mb-1">
            <Text className="font-semibold">Business Name:</Text>{" "}
            {businessName} (GSTIN: {gstin})
          </Text>

          <Text className="text-gray-700 mb-1">
            <Text className="font-semibold">Registered Mobile:</Text> {mobile}
          </Text>

          <Text className="text-gray-700 mb-1">
            <Text className="font-semibold">Linked Bank Account:</Text> {bank}
          </Text>

          <Text className="text-gray-700 mb-4">
            <Text className="font-semibold">Status:</Text>{" "}
            <Text className="text-green-600">Active</Text>
          </Text>

          {/* FEATURES */}
          <Text className="font-semibold text-gray-800 mb-2">
            What Your Bharat Connect B2B ID Enables
          </Text>

          <Text className="text-gray-600 mb-1">
            💳 Accept B2B payments directly to your bank account
          </Text>

          <Text className="text-gray-600 mb-1">
            📑 Fetch and link bills with invoices
          </Text>

          <Text className="text-gray-600 mb-1">
            ⚡ Faster payment reconciliation
          </Text>

          <Text className="text-gray-600 mb-6">
            🤝 Transact with verified buyers and seller
          </Text>
        </View>

        {/* RIGHT LOGO */}
        {/* <View className="justify-center items-center">
          <Image
            source={logo}
            style={{ width: 220, height: 120 }}
            resizeMode="contain"
          />
        </View> */}
      </View>

      {/* BUTTONS */}
      <View className="flex-row mt-4 space-x-4">

        <TouchableOpacity
          onPress={onStart}
          className="bg-purple-600 px-5 py-3 rounded-md"
        >
          <Text className="text-white font-semibold">
            Start using Bharat Connect
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onKnowMore}
          className="bg-purple-500 px-5 py-3 rounded-md"
        >
          <Text className="text-white font-semibold">
            Know More About Bharat Connect
          </Text>
        </TouchableOpacity>

      </View>
    </View>
  );
};

export default BharatConnectSuccess;