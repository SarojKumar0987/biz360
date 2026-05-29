import React from "react";

import { Text, TouchableOpacity, View } from "react-native";

import TextTicker from "react-native-text-ticker";

import { FontAwesome5, Ionicons } from "@expo/vector-icons";

const MarketplaceMarquee = () => {
  return (
    <View
      className="
        bg-slate-950
        border-y
        border-[#0C477C]
        overflow-hidden
        py-3
       
        relative
      "
    >
      {/* GRID BG */}
      <View
        className="
          absolute
          inset-0
          opacity-10
        "
        style={{
          backgroundColor: "#020617",

          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)
          `,

          backgroundSize: "32px 32px",
        }}
      />

      <TextTicker
        duration={18000}
        loop
        bounce={false}
        repeatSpacer={120}
        marqueeDelay={0}
        shouldAnimateTreshold={1}
      >
        <View className="flex-row items-center px-6">
          {/* ITEM */}
          <View className="flex-row items-center mr-10">
            <FontAwesome5 name="bolt" size={14} color="#fbbf24" />

            <Text
              className="
                text-white
                font-semibold
                text-[13px]
                tracking-[2px]
                uppercase
                ml-3
              "
            >
              Unlock Up To ₹50L Working Capital
            </Text>
          </View>

          {/* DOT */}
          <View className="w-1.5 h-1.5 rounded-full bg-[#0C477C] mr-10" />

          {/* ITEM */}
          <Text
            className="
              text-emerald-400
              font-black
              text-[13px]
              tracking-[2px]
              uppercase
              mr-10
            "
          >
            Zero Collateral Required
          </Text>

          {/* DOT */}
          <View className="w-1.5 h-1.5 rounded-full bg-[#0C477C] mr-10" />

          {/* ITEM */}
          <Text
            className="
              text-white
              font-black
              text-[13px]
              tracking-[2px]
              uppercase
              mr-10
            "
          >
            60-Day Credit Lines
          </Text>

          {/* DOT */}
          <View className="w-1.5 h-1.5 rounded-full bg-[#0C477C] mr-10" />

          {/* ITEM */}
          <Text
            className="
              text-white
              font-black
              text-[13px]
              tracking-[2px]
              uppercase
              mr-10
            "
          >
            Instant API Approval
          </Text>

          {/* BUTTON */}
          <TouchableOpacity
            activeOpacity={0.9}
            className="
              bg-white
              rounded-full
              px-5
              h-[38px]
              flex-row
              items-center
              justify-center
            "
          >
            <Text
              className="
                text-slate-900
                font-black
                text-[11px]
                uppercase
                tracking-[1px]
              "
            >
              Check Eligibility
            </Text>

            <Ionicons
              name="arrow-forward"
              size={14}
              color="#0f172a"
              style={{
                marginLeft: 6,
              }}
            />
          </TouchableOpacity>
        </View>
      </TextTicker>
    </View>
  );
};

export default MarketplaceMarquee;
