import React from "react";
import { ActivityIndicator, Platform, Text, View } from "react-native";

type Props = {
  visible: boolean;
  text?: string;
};

const ScreenLoader = ({ visible, text = "Please wait..." }: Props) => {
  if (!visible) return null;

  return (
    <View
      style={{
        position: Platform.OS === "web" ? "fixed" : "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        elevation: 9999, // Android
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <View className="bg-white px-6 py-5 rounded-xl items-center">
        <ActivityIndicator size="large" />
        <Text className="mt-3 text-sm text-gray-700">{text}</Text>
      </View>
    </View>
  );
};

export default ScreenLoader;
