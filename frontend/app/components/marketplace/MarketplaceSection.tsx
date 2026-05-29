import React from "react";

import { Text, TouchableOpacity, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import ProductSlider from "./ProductSlider";

interface Props {
  title: string;
  type: string;
}

const sectionContent: any = {
  trending: {
    subtitle: "High-margin products with immediate dispatch.",
  },

  new: {
    subtitle: "Fresh arrivals from verified OEM suppliers.",
  },

  clearance: {
    subtitle: "Overstock inventory at liquidation pricing.",
  },
};

const MarketplaceSection = ({ title, type }: Props) => {
  return (
    <View className="py-12">
      {/* HEADER */}
      <View className="px-6 mb-8">
        <View className="flex-row items-start justify-between">
          {/* LEFT */}
          <View className="flex-row">
            {/* RED BAR */}
            <View className="w-[4px] h-[52px] bg-[#B91C1C] rounded-full mr-4 mt-1" />

            <View>
              <Text
                className="
                  text-[22px]
                  font-black
                  text-gray-900
                  leading-tight
                "
              >
                {title}
              </Text>

              <Text
                className="
                  text-slate-500
                  mt-2
                  text-[15px]
                "
              >
                {sectionContent[type]?.subtitle}
              </Text>
            </View>
          </View>

          {/* BUTTON */}
          <TouchableOpacity
            activeOpacity={0.9}
            className="
              border
              border-slate-200
              px-5
              h-[46px]
              rounded-2xl
              flex-row
              items-center
              bg-white
            "
            style={{
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 2,
              },
              shadowOpacity: 0.04,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <Text className="font-bold text-slate-800">View All</Text>

            <Ionicons
              name="arrow-forward"
              size={16}
              color="#0f172a"
              style={{ marginLeft: 6 }}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* PRODUCTS */}
      <ProductSlider type={type} />
    </View>
  );
};

export default MarketplaceSection;
