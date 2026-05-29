import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

const SolutionSection: React.FC = () => {
  return (
    <View className="bg-black w-full items-center py-12 px-6">
      {/* Main container */}
      <View className="w-full max-w-[1100px] flex flex-col lg:flex-row items-center justify-between">
        {/* Left Side Text */}
        <View className="flex-1 mb-8 lg:mb-0">
          <Text className="text-white text-3xl lg:text-4xl font-bold mb-2">
            Want a Custom Solution?
          </Text>

          <Text className="text-white text-2xl lg:text-3xl font-bold mb-4">
            Let’s Tailor Our Services to Your Business Goals
          </Text>

          <Text className="text-gray-300 text-sm lg:text-base leading-relaxed max-w-[700px]">
            Whether you're building a custom storefront, integrating ERP
            systems, or developing white-label B2B platforms, Bizhub offers
            enterprise support to customize workflows, automate processes, and
            boost performance.
          </Text>
        </View>

        {/* Right Side Button */}
        <TouchableOpacity className="mt-4 px-6 py-3 rounded-full">
          <LinearGradient
            colors={["#e0464f", "#3f5ed4"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              paddingVertical: 12,
              paddingHorizontal: 24,
              borderRadius: 9999,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text className="text-white font-semibold text-base">
              Get Started
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SolutionSection;
