import img2 from "@/assets/images/blog_14-410x250.jpg";
import img1 from "@/assets/images/chart_4.png";
import img3 from "@/assets/images/Group-1000004740.png";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const ContentSection = () => {
  // Animated Value
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -25,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <ScrollView
      contentContainerStyle={{ alignItems: "center" }}
      className="bg-white py-10 px-4"
    >
      {/* Main Wrapper */}
      <View className="w-full flex flex-col lg:flex-row justify-between items-center gap-10 max-w-full lg:max-w-[1200px]">
        {/* LEFT SECTION */}
        <View className="w-full lg:w-1/2 items-center lg:items-start">
          <Text className="font-extrabold text-black text-[28px] lg:text-[40px] text-center lg:text-left leading-tight mb-4 px-2 lg:px-0">
            Powering Smart{"\n"}B2B Transactions
          </Text>
          <Text className="text-gray-600 text-base lg:text-lg leading-6 lg:leading-7 text-center lg:text-left mb-6">
            Connect with verified vendors and trusted manufacturers through our
            secure B2B marketplace. Get access to quality products, wholesale
            deals, and reliable suppliers. Simplify sourcing, ensure authentic
            transactions, and grow your business with confidence and efficiency.
          </Text>

          {/* Email Input + Subscribe Button */}
          <View className="w-full flex flex-col lg:flex-row items-center gap-4">
            <TextInput
              placeholder="Enter your email"
              placeholderTextColor="#666"
              className="flex-1 px-6 py-3 border border-gray-300 rounded-full text-sm w-full bg-white"
            />
            <TouchableOpacity>
              <LinearGradient
                colors={["#e0464f", "#3f5ed4"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  paddingVertical: 12,
                  paddingHorizontal: 24,
                  borderRadius: 9999,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text className="text-sm font-semibold text-white">
                  Subscribe
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* RIGHT SECTION */}
        <View className="w-full lg:w-1/2 flex flex-col lg:flex-row justify-center gap-6 items-center">
          {/* STATS CARD + CHART with Animation */}
          <Animated.View
            style={{ transform: [{ translateY: floatAnim }] }}
            className="flex-col items-center gap-4 w-full lg:w-1/2"
          >
            <Image
              source={img1}
              className="w-[60%] rounded-2xl"
              resizeMode="contain"
              style={{
                width: 170,
                height: 220,
              }}
            />

            <View className="bg-black rounded-2xl p-4 w-5/6 shadow-lg items-start">
              <Text className="text-white font-semibold text-sm">
                Total Businesses Onboarded
              </Text>
              <View className="flex-row items-center gap-2 mt-1">
                <Text className="text-white font-bold text-lg">200+</Text>
                <View className="bg-green-600 px-2 py-0.5 rounded-full">
                  <Text className="text-xs text-white">+11%</Text>
                </View>
              </View>
            </View>
          </Animated.View>

          {/* IMAGES */}
          <View className="flex-col justify-center items-center gap-4 w-full lg:w-1/2">
            <Image
              source={img2}
              className="w-[80%] rounded-2xl"
              style={{
                width: 280,
                height: 180,
              }}
            />
            <Image
              source={img3}
              className="w-[80%] rounded-2xl"
              style={{
                width: 280,
                height: 320,
              }}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default ContentSection;
