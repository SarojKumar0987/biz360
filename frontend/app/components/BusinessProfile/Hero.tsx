import { Colors } from "@/constants/colors";
import { FontAwesome, FontAwesome6 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ImageBackground, Text, TouchableOpacity, View } from "react-native";

interface HeroProps {
  onSwitchTab: (tab: string) => void;
}

const Hero = ({ onSwitchTab }: HeroProps) => {
  return (
    <ImageBackground
      source={{
        uri: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=2000&q=80",
      }}
      className="h-[300px] w-full justify-end pb-8"
      resizeMode="cover"
    >
      <LinearGradient
        colors={["rgba(15, 23, 42, 0.3)", "rgba(15, 23, 42, 0.8)", "#0f172a"]}
        className="absolute inset-0"
      />

      <View className="px-4 lg:px-6 flex-col md:flex-row items-start md:items-end justify-between gap-4">
        <View className="flex-row items-end gap-4">
          <TouchableOpacity
            onPress={() => onSwitchTab("biztrust")}
            className="w-20 h-20 bg-white rounded-xl items-center justify-center p-1.5 shadow-xl border border-white/20 relative"
          >
            <View className="absolute -bottom-2 -right-2 bg-emerald-500 px-2 py-0.5 rounded shadow-lg border border-emerald-400 z-10">
              <Text className="text-white text-[8px] font-black uppercase tracking-widest whitespace-nowrap">
                {/* <FontAwesome6 name="shield-check" size={8} color="white" />{" "} */}
                BizTrust Verified
              </Text>
            </View>
            <View className="w-full h-full bg-slate-50 border border-slate-100 rounded-lg items-center justify-center">
              <Text className="text-brand font-black text-xl tracking-tighter">
                ACME
              </Text>
            </View>
          </TouchableOpacity>

          <View className="pb-0.5">
            <View className="flex-row flex-wrap items-center gap-2 mb-1.5">
              <View className="bg-amber-500/90 border border-amber-500 px-2 py-0.5 rounded flex-row items-center gap-1 shadow-sm">
                <FontAwesome name="star" size={8} color={Colors.white} />
                <Text className="text-white text-[9px] font-bold uppercase tracking-widest">
                  4.8 Rating
                </Text>
              </View>
              <View className="bg-white/10 border border-white/20 px-2 py-0.5 rounded flex-row items-center gap-1">
                <FontAwesome6 name="file-invoice" size={8} color="#93c5fd" />
                <Text className="text-white text-[9px] font-bold uppercase tracking-widest">
                  GST: 24ABCDE****F1Z5
                </Text>
              </View>
              <View className="bg-white/95 border border-white/20 px-2 py-0.5 rounded flex-row items-center gap-1 shadow-md">
                <View className="flex-row items-center">
                  <FontAwesome6
                    name="bolt"
                    size={8}
                    color={Colors.bharat.orange}
                  />
                  <Text className="text-bharat-blue font-black tracking-tighter text-[9px]">
                    BHARAT
                    <Text className="text-bharat-green font-semibold">
                      CONNECT
                    </Text>
                  </Text>
                </View>
              </View>
            </View>
            <Text className="text-2xl font-extrabold text-white tracking-tight leading-tight">
              Acme Industrial Technologies Pvt. Ltd.
            </Text>
            <View className="flex-row items-center gap-2">
              <View className="flex-row items-center">
                <FontAwesome6 name="industry" size={10} color="#94a3b8" />
                <Text className="text-white text-[10px] font-medium ml-1">
                  Trade Name: Acme Industries
                </Text>
              </View>
              <Text className="text-slate-500">•</Text>
              <View className="flex-row items-center">
                <FontAwesome6 name="quote-left" size={10} color="#155c9e" />
                <Text className="text-slate-300 text-[10px] font-medium ml-1 italic">
                  Precision Engineering for Industrial Growth
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View className="flex-row items-center gap-2 w-full md:w-auto mt-4">
          <TouchableOpacity
            onPress={() => onSwitchTab("contact")}
            className="flex-1 bg-accent px-5 py-2.5 rounded-md flex-row items-center justify-center gap-1.5 shadow-lg"
          >
            <FontAwesome6 name="paper-plane" size={12} color="white" />
            <Text className="text-white font-bold text-[11px]">
              Send Inquiry
            </Text>
          </TouchableOpacity>
          <TouchableOpacity className="bg-[#25D366] px-4 py-2.5 rounded-md flex-row items-center justify-center gap-1.5 shadow-lg">
            <FontAwesome6 name="whatsapp" size={14} color="white" />
            <Text className="text-white font-bold text-[11px]">Chat</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
};

export default Hero;
