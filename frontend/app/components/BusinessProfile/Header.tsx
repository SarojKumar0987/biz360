import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { BlurView } from "expo-blur";

const Header = () => {
  return (
    <BlurView intensity={80} tint="light" className="h-12 border-b border-black/5 flex-row justify-between items-center px-4 lg:px-6 z-50">
      <TouchableOpacity className="flex-row items-center gap-1.5">
        <FontAwesome6 name="shapes" size={16} color="#CC3333" />
        <Text className="text-lg font-black text-brand tracking-tight">Biz360</Text>
      </TouchableOpacity>
      
      <View className="flex-row items-center gap-4">
        <TouchableOpacity className="flex-row items-center gap-1">
          <FontAwesome6 name="arrow-left" size={12} color="#475569" />
          <Text className="text-xs font-semibold text-slate-600">Marketplace</Text>
        </TouchableOpacity>
        <View className="h-4 w-px bg-slate-200" />
        <TouchableOpacity className="flex-row items-center gap-1">
          <FontAwesome6 name="user" size={12} color="#475569" />
          <Text className="text-xs font-semibold text-slate-600">Sign In</Text>
        </TouchableOpacity>
      </View>
    </BlurView>
  );
};

export default Header;
