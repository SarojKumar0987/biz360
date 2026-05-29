import testimonialImg from "@/assets/images/chart.png";
import img3 from "@/assets/images/electricity.png";
import img1 from "@/assets/images/img-choose.jpg";
import img2 from "@/assets/images/increase.png";

import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  ScrollView,
  Text,
  View,
} from "react-native";

const screenWidth = Dimensions.get("window").width;

const isDesktop = screenWidth > 1000;
const isTablet = screenWidth > 600 && screenWidth <= 1000;

const HeroSection: React.FC = () => {
  // FLOAT ANIMATIONS
  const floatAnim1 = useRef(new Animated.Value(0)).current;
  const floatAnim2 = useRef(new Animated.Value(0)).current;
  const sideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim1, {
          toValue: -10,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim1, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim2, {
          toValue: -12,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim2, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(sideAnim, {
          toValue: 10,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(sideAnim, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return (
    <ScrollView
      className="bg-[#071a33] py-20 px-5"
      contentContainerStyle={{ alignItems: "center" }}
    >
      <View
        className={`w-full max-w-[1200px] ${
          isDesktop ? "flex-row items-center justify-between" : "flex-col"
        }`}
      >
        {/* LEFT CONTENT */}
        <View className={`${isDesktop ? "w-[48%]" : "w-full"} mb-14 lg:mb-0`}>
          {/* BADGE */}
          <View className="self-center bg-red-500/10 border border-red-500 px-5 py-2 rounded-full mb-6">
            <Text className="text-red-400 text-xs font-extrabold tracking-[2px]">
              🔥 EMPOWERING BUSINESS GROWTH
            </Text>
          </View>

          {/* HEADING */}
          <Text className="text-white text-[34px] lg:text-[52px] leading-[46px] lg:leading-[64px] font-extrabold mb-6">
            Powering India’s <Text className="text-[#b91c1c]">B2B Future</Text>{" "}
            with Trust, Technology & Transformation
          </Text>

          {/* DESCRIPTION */}
          <Text className="text-slate-300 text-[15px] lg:text-[17px] leading-8 mb-8">
            Biz360 empowers SMEs with seamless procurement, wholesale trade, and
            digital supply chain solutions. We connect verified manufacturers,
            wholesalers, and institutional buyers through trusted technology and
            embedded financing.
          </Text>

          {/* STATS */}
          <View
            className={`${
              isTablet || isDesktop ? "flex-row items-center" : "flex-col"
            } gap-8`}
          >
            <View>
              <Text className="text-white text-[32px] font-extrabold">
                10K+
              </Text>
              <Text className="text-slate-400">Verified Businesses</Text>
            </View>

            <View>
              <Text className="text-white text-[32px] font-extrabold">25+</Text>
              <Text className="text-slate-400">Industry Categories</Text>
            </View>

            <View>
              <Text className="text-white text-[32px] font-extrabold">
                PAN India
              </Text>
              <Text className="text-slate-400">Supply Network</Text>
            </View>
          </View>
        </View>

        {/* RIGHT IMAGE SECTION */}
        <View
          className={`relative ${
            isDesktop ? "w-[48%]" : "w-full"
          } items-center justify-center`}
        >
          {/* MAIN IMAGE */}
          <Image
            source={img1}
            resizeMode="cover"
            style={{
              width: "100%",
              height: isDesktop ? 500 : 380,
              borderRadius: 24,
            }}
          />

          {/* TOP CARD */}
          <Animated.View
            style={{
              transform: [{ translateY: floatAnim1 }],
              position: "absolute",
              top: 25,
              left: 15,
            }}
            className="bg-white px-4 py-4 rounded-2xl shadow-xl border border-slate-200"
          >
            <Image
              source={img2}
              style={{ width: 55, height: 55 }}
              resizeMode="contain"
            />
          </Animated.View>

          {/* BOTTOM CARD */}
          <Animated.View
            style={{
              transform: [{ translateY: floatAnim2 }],
              position: "absolute",
              bottom: 25,
              left: 15,
            }}
            className="bg-white px-4 py-4 rounded-2xl shadow-xl border border-slate-200"
          >
            <Image
              source={img3}
              style={{ width: 55, height: 55 }}
              resizeMode="contain"
            />
          </Animated.View>

          {/* CHART CARD */}
          <Animated.View
            style={{
              transform: [{ translateX: sideAnim }],
              position: "absolute",
              right: isDesktop ? -20 : 10,
              bottom: 40,
            }}
            className="bg-white px-5 py-5 rounded-2xl shadow-2xl border border-slate-200"
          >
            <Image
              source={testimonialImg}
              style={{
                width: isDesktop ? 140 : 100,
                height: isDesktop ? 140 : 100,
              }}
              resizeMode="contain"
            />
          </Animated.View>
        </View>
      </View>
    </ScrollView>
  );
};

export default HeroSection;
