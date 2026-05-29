import React from "react";

import { Text, TouchableOpacity, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import MarketplaceCategorySlider from "./MarketplaceCategorySlider";

const MarketplaceCategorySection = () => {
  return (
    <View className="px-6 py-12">
      {/* HEADER */}
      <View className="flex-row items-start justify-between mb-8">
        <View>
          <Text
            className="
              text-[22px]
              font-black
              text-gray-900
            "
          >
            Agriculture & AgroTech Categories
          </Text>

          <Text
            className="
              text-slate-500
              mt-2
              text-[15px]
            "
          >
            Explore standardized products ready for bulk procurement.
          </Text>
        </View>

        {/* BUTTON */}
        <TouchableOpacity
          className="
            border
            border-slate-200
            px-5
            h-[46px]
            rounded-2xl
            flex-row
            items-center
          "
        >
          <Text className="font-bold text-slate-800">View all categories</Text>

          <Ionicons
            name="arrow-forward"
            size={16}
            color="#0f172a"
            style={{ marginLeft: 6 }}
          />
        </TouchableOpacity>
      </View>

      {/* SLIDER */}
      <MarketplaceCategorySlider />
    </View>
  );
};

export default MarketplaceCategorySection;
