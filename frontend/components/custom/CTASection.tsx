import React from "react";
import { Image, Platform, Text, TouchableOpacity, View } from "react-native";

const CTASection = () => {
  return (
    <View className="w-full bg-white py-20 px-5 items-center">
      {/* CARD CONTAINER */}
      <View
        className="w-full max-w-[1000px] bg-[#0f172a] rounded-[32px] overflow-hidden relative items-center justify-center px-6 py-12 md:py-16 md:px-16"
        style={{
          elevation: 20, // Shadow for Android
          shadowColor: "#000", // Shadow for iOS
          shadowOffset: { width: 0, height: 25 },
          shadowOpacity: 0.3,
          shadowRadius: 40,
        }}
      >
        {/* TEXTURE OVERLAY (Matches HTML stardust.png) */}
        <Image
          source={{
            uri: "https://www.transparenttextures.com/patterns/stardust.png",
          }}
          className="absolute inset-0 w-full h-full opacity-10"
          resizeMode="repeat"
        />

        {/* CONTENT */}
        <View className="relative z-10 w-full items-center">
          <Text
            className="text-3xl md:text-5xl font-black text-white text-center mb-5 tracking-tight"
            style={{ lineHeight: Platform.OS === "ios" ? 44 : 52 }}
          >
            Ready to transform your supply{"\n"}chain?
          </Text>

          <Text className="text-base md:text-lg text-slate-300 font-medium text-center mb-10 max-w-2xl leading-relaxed">
            Join India's most trusted digital network to discover, transact, and
            scale with verified manufacturers and distributors today.
          </Text>

          {/* BUTTONS CONTAINER */}
          <View className="w-full sm:flex-row flex-col items-center justify-center gap-4 sm:gap-6">
            {/* PRIMARY BUTTON (Red) */}
            <TouchableOpacity
              className="bg-[#B52020] px-8 py-4 rounded-xl w-full sm:w-auto items-center justify-center"
              activeOpacity={0.8}
            >
              <Text className="text-white font-black text-base">
                Start Selling Today
              </Text>
            </TouchableOpacity>

            {/* SECONDARY BUTTON (Dark/Glass) */}
            <TouchableOpacity
              className="bg-white/10 border border-white/20 px-8 py-4 rounded-xl w-full sm:w-auto items-center justify-center"
              activeOpacity={0.8}
            >
              <Text className="text-white font-bold text-base">
                Book an Enterprise Demo
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

export default CTASection;
