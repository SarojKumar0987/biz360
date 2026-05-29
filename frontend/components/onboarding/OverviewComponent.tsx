import { Banknote, Building2, FileText, User } from "lucide-react-native";
import React from "react";
import { ScrollView, Text, View } from "react-native";

const OverviewComponent = ({ onProceed }: { onProceed: () => void }) => {
  return (
    <View className="flex-1 flex-row bg-white mt-10">
      <ScrollView showsVerticalScrollIndicator={false} className="w-full p-10">
        <Text className="text-2xl font-bold text-gray-900">
          Smart Onboarding for Smarter Business
        </Text>

        <Text className="text-gray-500 mt-2 mb-6">
          Verify once, connect everything, and grow your business securely.
        </Text>

        {/* STEP CARDS */}
        <View className="border border-gray-200 rounded-xl p-4 mb-4 flex-row items-start">
          <User size={28} color="#5B21B6" />
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-gray-800">
              STEP 1 : Add Primary Business User
            </Text>
            <Text className="text-gray-500 text-sm">
              Allow user to act as admin of business account.
            </Text>
          </View>
        </View>

        <View className="border border-gray-200 rounded-xl p-4 mb-4 flex-row items-start">
          <FileText size={28} color="#2563EB" />
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-gray-800">
              STEP 2 : Add & Verify GST Details
            </Text>
            <Text className="text-gray-500 text-sm">
              We will fetch validated details from government sources using GSTIN.
            </Text>
          </View>
        </View>

        <View className="border border-gray-200 rounded-xl p-4 mb-4 flex-row items-start">
          <Banknote size={28} color="#059669" />
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-gray-800">
              STEP 3 : Fetch & Verify Business Banking Details
            </Text>
            <Text className="text-gray-500 text-sm">
              Verify business banking details using Account Aggregator framework.
            </Text>
          </View>
        </View>

        <View className="border border-gray-200 rounded-xl p-4 mb-6 flex-row items-start">
          <Building2 size={28} color="#D946EF" />
          <View className="ml-3 flex-1">
            <Text className="font-semibold text-gray-800">
              STEP 4 : Update Business Preferences
            </Text>
            <Text className="text-gray-500 text-sm">
              Explore Bharat Connect for business features for Businesses.
            </Text>
          </View>
        </View>

        {/* <TouchableOpacity
          onPress={onProceed}
          className="bg-blue-600 py-3 px-6 rounded-full w-40 flex-row items-center justify-center"
        >
          <Text className="text-white font-semibold text-base">Proceed</Text>
        </TouchableOpacity> */}
      </ScrollView>
    </View>
  );
};

export default OverviewComponent;
