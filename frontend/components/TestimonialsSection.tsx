import img from "@/assets/images/testimonial-4.png";
import { Entypo } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, Easing, Image, Text, View } from "react-native";

const screenWidth = Dimensions.get("window").width;

const isDesktop = screenWidth > 1000;
const isTablet = screenWidth > 600 && screenWidth <= 1000;

const TestimonialsSection: React.FC = () => {
  // FLOATING ANIMATION
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -18,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return (
    <View className="bg-[#fff] py-12 px-5 items-center">
      <View className="w-full max-w-[1200px]">
        {/* BADGE */}
        <View className="self-center bg-blue-50 border border-blue-100 px-5 rounded-full mb-6">
          <Text className="text-[#0C477C] text-xs font-extrabold tracking-[2px]">
            TESTIMONIALS
          </Text>
        </View>

        {/* HEADING */}
        <Text className="text-center text-[38px] leading-[48px] font-extrabold text-slate-900 mb-14">
          Love From Our <Text className="text-[#b91c1c]">Clients</Text>
        </Text>

        {/* MAIN SECTION */}
        <View
          className={`w-full ${
            isDesktop ? "flex-row items-center justify-between" : "flex-col"
          }`}
        >
          {/* LEFT CONTENT */}
          <View className={`${isDesktop ? "w-[48%]" : "w-full"} mb-14 lg:mb-0`}>
            {/* QUOTE CARD */}
            <View className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
              {/* QUOTE ICON */}
              <View className="w-16 h-16 rounded-2xl bg-[#0C477C] items-center justify-center mb-6">
                <Entypo name="quote" size={28} color="#fff" />
              </View>

              {/* TEXT */}
              <Text className="text-slate-700 text-[16px] leading-8 mb-6">
                From bulk buying discounts to smart inventory management tools,{" "}
                <Text className="font-extrabold text-slate-900">Biz360</Text>{" "}
                has transformed how we manage our procurement and vendor
                operations. The platform is seamless, efficient, and incredibly
                reliable.
              </Text>

              {/* USER INFO */}
              <View className="border-t border-slate-200 pt-5">
                <Text className="text-[18px] font-bold text-slate-900">
                  Rajesh Mehta
                </Text>

                <Text className="text-slate-500 mt-1">
                  Director, Mehta Industrial Supplies
                </Text>
              </View>
            </View>
          </View>

          {/* RIGHT IMAGE */}
          <View
            className={`relative items-center justify-center ${
              isDesktop ? "w-[48%]" : "w-full"
            }`}
          >
            {/* BACKGROUND CIRCLE */}
            <View
              style={{
                width: isDesktop ? 420 : 300,
                height: isDesktop ? 420 : 300,
              }}
              className="absolute rounded-full bg-blue-100 opacity-50"
            />

            {/* FLOATING IMAGE */}
            <Animated.View
              style={{
                transform: [{ translateY: floatAnim }],
              }}
            >
              <Image
                source={img}
                resizeMode="contain"
                style={{
                  width: isDesktop ? 500 : isTablet ? 420 : 300,
                  height: isDesktop ? 500 : isTablet ? 420 : 300,
                }}
              />
            </Animated.View>

            {/* FLOATING STATS CARD */}
            <View className="absolute bottom-8 right-0 bg-white px-6 py-4 rounded-2xl shadow-xl border border-slate-200">
              <Text className="text-[24px] font-extrabold text-[#0C477C]">
                4.9★
              </Text>

              <Text className="text-slate-500 text-sm">
                Client Satisfaction
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default TestimonialsSection;
