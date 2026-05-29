import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface Props {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}

export default function PaymentOptionCard({
  icon,
  title,
  subtitle,
  onPress,
}: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="flex-1 bg-white items-center p-4 rounded-xl border border-gray-200 shadow-sm"
    >
      {/* Icon Circle */}
      <View className="items-center mb-3">
        <View className="w-14 h-14 rounded-full bg-purple-600 items-center justify-center">
          <Ionicons name={icon} size={26} color="white" />
        </View>
      </View>

      {/* Title */}
      <Text className="text-base font-semibold text-center mt-2">{title}</Text>

      {/* Subtitle */}
      <Text className="text-gray-500 text-xs text-center mt-1">{subtitle}</Text>
    </TouchableOpacity>
  );
}
