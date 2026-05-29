import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Dimensions, Image, Text, TouchableOpacity, View } from "react-native";
import bharatConnectLogo from "../../assets/images/bharat-connect/Bharat_Connect_Primary_Logo.png";

const TabHeader: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"buyer" | "seller">("buyer");

  const screenWidth = Dimensions.get("window").width;
  const isMobile = screenWidth < 768;

  return (
    <View
      className={`mb-5 ${isMobile
        ? "flex-col space-y-4"
        : "flex-row justify-between items-center"
        }`}
    >
      {/* Tabs */}
      <View
        className={`flex-row ${isMobile ? "justify-between" : "space-x-6"}`}
      >
        {/* Buyer Tab */}
        <TouchableOpacity onPress={() => setActiveTab("buyer")}>
          <Text
            className={`text-lg ${activeTab === "buyer"
              ? "font-bold text-[#5B4BFC]"
              : "font-medium text-gray-500"
              }`}
          >
            Dashboard
          </Text>

          {activeTab === "buyer" && (
            <View className="h-[3px] bg-[#5B4BFC] mt-1 rounded-full" />
          )}
        </TouchableOpacity>

        {/* Seller Tab */}
        {/* <TouchableOpacity onPress={() => setActiveTab("seller")}>
          <Text
            className={`text-lg ${
              activeTab === "seller"
                ? "font-bold text-[#5B4BFC]"
                : "font-medium text-gray-500"
            }`}
          >
            Seller Dashboard
          </Text>

          {activeTab === "seller" && (
            <View className="h-[3px] bg-[#5B4BFC] mt-1 rounded-full" />
          )}
        </TouchableOpacity> */}
      </View>

      {/* Right Section */}
      <View className="flex-row items-center space-x-4">

        {/* Bharat Connect Powered By */}
        <View className="flex-row items-center h-[32px]">
          <Text className="text-xs font-semibold text-gray-500 mr-1">
            Powered By
          </Text>

          <Image
            source={bharatConnectLogo}
            style={{
              width: 70,
              height: 22,
              resizeMode: "contain"
            }}
          />
        </View>

        {/* Calendar Filter */}
        <TouchableOpacity
          className="flex-row items-center bg-white px-3 py-2 rounded-xl shadow-sm border border-gray-200"
        >
          <Ionicons name="calendar-outline" size={18} color="black" />
          <Text className="ml-2 text-sm font-medium text-gray-800">
            This month
          </Text>
          <Ionicons name="chevron-down" size={16} color="black" />
        </TouchableOpacity>

      </View>
    </View>
  );
};

export default TabHeader;
