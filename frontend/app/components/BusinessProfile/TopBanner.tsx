import { Colors } from "@/constants/colors";
import { FontAwesome6 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

const TopBanner = () => {
  return (
    <LinearGradient
      colors={[Colors.brand.DEFAULT, Colors.brand.dark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      className="py-1.5 mt-20 px-4 flex-row justify-center items-center gap-2 border-b border-white/10"
    >
      <View className="flex-row items-center gap-2">
        <View className="bg-accent px-1.5 py-0.5 rounded border border-accent-hover">
          <Text className="text-white text-[8px] font-bold uppercase tracking-wider">
            Live
          </Text>
        </View>
        <Text className="text-white text-[9px] md:text-[10px] font-medium">
          Join 15,000+ businesses buying & selling securely on Biz360.
        </Text>
      </View>
      <TouchableOpacity className="bg-white px-2.5 py-1 rounded shadow-sm flex-row items-center gap-1.5">
        <Text className="text-slate-900 text-[9px] font-bold">
          Create Free Profile
        </Text>
        <FontAwesome6 name="arrow-right" size={8} color={Colors.slate[900]} />
      </TouchableOpacity>
    </LinearGradient>
  );
};

export default TopBanner;
