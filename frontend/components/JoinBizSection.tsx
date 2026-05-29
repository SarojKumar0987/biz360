import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
    Dimensions,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const screenWidth = Dimensions.get("window").width;
const isDesktop = screenWidth > 900;
const isTablet = screenWidth > 600 && screenWidth <= 900;

const JoinBizSection = () => {
  return (
    <View className="bg-[#1f4f7a] py-16 px-5 items-center">
      <View className="w-full max-w-[1100px] items-center">
        {/* TOP BADGE */}
        <View className="bg-white/10 px-5 py-2 rounded-full mb-6">
          <Text className="text-white text-xs font-bold tracking-[2px]">
            🚀 JOIN BIZ360 TODAY
          </Text>
        </View>

        {/* HEADING */}
        <Text className="text-center text-[36px] leading-[46px] font-extrabold text-white mb-10">
          Claim Your{" "}
          <Text className="text-[#ff6b6b]">Verified Business Identity</Text>
        </Text>

        {/* INPUT ROW */}
        <View
          className={`w-full ${
            isDesktop ? "flex-row" : "flex-col"
          } items-center justify-center`}
        >
          <TextInput
            placeholder="Enter Company Name"
            placeholderTextColor="#888"
            className="bg-white rounded-xl px-6 py-4 text-[15px] w-full max-w-[320px] mr-3 mb-3"
          />

          <TextInput
            placeholder="Enter 15-digit GSTIN *"
            placeholderTextColor="#888"
            className="bg-white rounded-xl px-6 py-4 text-[15px] w-full max-w-[320px] mr-3 mb-3"
          />

          <TouchableOpacity className="bg-[#c81e1e] px-8 py-4 rounded-xl mb-3">
            <Text className="text-white font-bold text-[15px]">
              Launch Storefront →
            </Text>
          </TouchableOpacity>
        </View>

        {/* BOTTOM INFO */}
        <View className="flex-row flex-wrap justify-center mt-6">
          <View className="flex-row items-center mx-3 mt-2">
            <Ionicons name="time-outline" size={16} color="#cbd5e1" />
            <Text className="text-slate-200 ml-2">Live in 10 mins</Text>
          </View>

          <View className="flex-row items-center mx-3 mt-2">
            <Ionicons name="pricetag-outline" size={16} color="#cbd5e1" />
            <Text className="text-slate-200 ml-2">Zero setup fees</Text>
          </View>

          <View className="flex-row items-center mx-3 mt-2">
            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color="#cbd5e1"
            />
            <Text className="text-slate-200 ml-2">100% KYC Verified</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default JoinBizSection;
