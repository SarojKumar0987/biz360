import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Text, TouchableOpacity } from "react-native";

interface BackButtonProps {
  onBack: () => void;
  label?: string;
}

const CustomBackButton: React.FC<BackButtonProps> = ({ onBack, label = "Back" }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onBack}
      className="flex-row items-center"
    >
      <LinearGradient
        colors={["#3f5ed4", "#e0464f"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="flex-row items-center px-4 py-2 rounded-full shadow-md"
      >
        <Ionicons name="arrow-back" size={20} color="#fff" />
        <Text className="text-white text-base font-medium ml-2">{label}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

export default CustomBackButton;
