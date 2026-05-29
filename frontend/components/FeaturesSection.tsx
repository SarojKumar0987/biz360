import testimonialImg from "@/assets/images/chart.png";
import img3 from "@/assets/images/electricity.png";
import img2 from "@/assets/images/increase.png";
import img1 from "@/assets/images/keybanr.png";
import { Entypo } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, Easing, Image, Text, View } from "react-native";

const FeaturesSection: React.FC = () => {
  // Floating Animations
  const floatYTop = useRef(new Animated.Value(0)).current;
  const floatYBottom = useRef(new Animated.Value(0)).current;
  const floatXCard = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Top Icon Up-Down
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatYTop, {
          toValue: -12,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatYTop, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Bottom Icon Up-Down
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatYBottom, {
          toValue: 12,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatYBottom, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Stats Card Left-Right Float
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatXCard, {
          toValue: 14,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatXCard, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return (
    <View className="bg-white py-12 px-6 items-center">
      {/* Top Tag */}
      <View className="px-5 py-1.5 rounded-full bg-[#EDE6FF] mb-3">
        <Text className="text-sm font-semibold tracking-wider">
          <Text className="text-red-500">FEA</Text>
          <Text className="text-blue-500">TURES</Text>
        </Text>
      </View>

      {/* Heading */}
      <Text className="text-3xl font-bold text-black mb-10 text-center">
        Biz360 Features: Driving Business Growth
      </Text>

      {/* Main Wrapper */}
      <View className="flex flex-col lg:flex-row items-center justify-between max-w-[1100px] w-full">
        {/* Left Side */}
        <View className="relative flex-1 items-center justify-center mb-12 lg:mb-0">
          <View className="absolute bg-[#F2ECFF] w-[380px] h-[380px] rounded-full opacity-60 -z-10" />

          {/* Main Image */}
          <Image
            source={img1}
            style={{ width: 450, height: 450, borderRadius: 15 }}
            resizeMode="cover"
          />

          {/* Floating Icon Top Left */}
          <Animated.View
            style={{
              position: "absolute",
              top: 40,
              left: 60,
              backgroundColor: "#ffffff",
              padding: 10,
              borderRadius: 16,
              elevation: 6,
              transform: [{ translateY: floatYTop }],
            }}
            className="bg-white p-3 rounded-xl shadow-lg"
          >
            <Image
              source={img2}
              style={{ width: 60, height: 60 }}
              resizeMode="contain"
            />
          </Animated.View>

          {/* Floating Icon Bottom Left */}
          <Animated.View
            style={{
              position: "absolute",
              bottom: 40,
              left: 60,
              backgroundColor: "#ffffff",
              padding: 10,
              borderRadius: 16,
              elevation: 6,
              transform: [{ translateY: floatYBottom }],
            }}
            className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-xl shadow-lg"
          >
            <Image
              source={img3}
              style={{ width: 60, height: 60 }}
              resizeMode="contain"
            />
          </Animated.View>

          {/* Stats Card Image Floating Left-Right */}
          <Animated.View
            style={{
              position: "absolute",
              bottom: 6,
              right: 15,
              transform: [{ translateX: floatXCard }],
            }}
            className="rounded-2xl items-center shadow-xl"
          >
            <Image
              source={testimonialImg}
              style={{ width: 150, height: 150 }}
              resizeMode="contain"
            />
          </Animated.View>
        </View>

        {/* Right Side */}
        <View className="flex-1 px-4">
          <Text className="text-gray-600 text-base leading-7 mb-6">
            Explore our key features designed to streamline operations and boost
            growth...
          </Text>

          {/* Features List */}
          <View className="space-y-4">
            {/* Feature 1 */}
            <View className="bg-[#f9f9ff] p-4 rounded-xl shadow-sm">
              <Text className="text-lg font-bold text-black mb-2">
                1. Verified Vendors & Secure Transactions
              </Text>
              <View className="flex-row items-start mb-1">
                <Entypo name="check" size={16} color="#4CAF50" />
                <Text className="ml-2 text-gray-700 text-sm flex-1">
                  Access trusted vendors with verified credentials for reliable
                  business transactions and peace of mind.
                </Text>
              </View>
              <View className="flex-row items-start">
                <Entypo name="check" size={16} color="#4CAF50" />
                <Text className="ml-2 text-gray-700 text-sm flex-1">
                  Ensure secure, transparent payments and avoid fraud with our
                  trusted, encrypted transaction platform.
                </Text>
              </View>
            </View>

            {/* Feature 2 */}
            <View className="bg-[#f9f9ff] p-3 rounded-xl shadow-sm">
              <Text className="text-lg font-bold text-black">
                2. Bulk Purchasing at Best Prices
              </Text>
            </View>

            {/* Feature 3 */}
            <View className="bg-[#f9f9ff] p-3 rounded-xl shadow-sm">
              <Text className="text-lg font-bold text-black">
                3. Flexible Payments & Business Financing
              </Text>
            </View>

            {/* Feature 4 */}
            <View className="bg-[#f9f9ff] p-3 rounded-xl shadow-sm">
              <Text className="text-lg font-bold text-black">
                4. Smart Invoicing & Inventory Tools
              </Text>
            </View>

            {/* Feature 5 */}
            <View className="bg-[#f9f9ff] p-3 rounded-xl shadow-sm">
              <Text className="text-lg font-bold text-black">
                5. Effortless Search & Direct Communication
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default FeaturesSection;
