import React from "react";
import { Text, View } from "react-native";
import Header from "../../components/Header";

export default function MenuScreen() {
  return (
    <View className="flex-1 bg-gray-100">
      {/* Header with Hamburger */}
      <Header />

      {/* Screen Content */}
      <View className="flex-1 justify-center items-center">
        <Text className="text-lg font-bold">Menu Screen</Text>
        <Text className="text-gray-600 mt-2 text-center">
          This is the Menu tab in your sidebar. You can add your menu items,
          links, or other content here.
        </Text>
      </View>
    </View>
  );
}
