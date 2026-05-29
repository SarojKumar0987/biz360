import React from "react";
import { View } from "react-native";

const ResponsiveField = ({ children }: any) => {
  return (
    <View className="w-full sm:w-[48%]  lg:w-[32%] mb-4">
      {children}
    </View>
  );
};

export default ResponsiveField;
