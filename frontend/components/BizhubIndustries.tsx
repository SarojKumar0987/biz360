import banr from "@/assets/images/banr.png";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";

const BizhubIndustries = () => {
  return (
    <ScrollView
      contentContainerStyle={{ alignItems: "center" }}
      className="bg-white py-10 px-4"
    >
      {/* Text Section */}
      <View className="max-w-[1100px] w-full mb-8">
        <Text className="text-base text-gray-700 leading-6 mb-3">
          At <Text className="font-semibold text-gray-900">Biz360</Text>,
          every success story begins with a challenge—and ends with
          transformation. From agri-tech pioneers to metal manufacturers and
          textile innovators, our platform has become the trusted growth partner
          for businesses seeking speed, scale, and supply chain intelligence.
        </Text>

        <Text className="text-base text-gray-700 leading-6 mb-3">
          We believe in more than just transactions—we build ecosystems. By
          connecting verified buyers and sellers, offering smart procurement
          tools, and enabling credit-based trade, Biz360 helps businesses unlock
          their full potential in the digital B2B landscape.
        </Text>

        <Text className="text-base text-gray-700 leading-6 mb-3">
          Explore how diverse industries—from organic farming and green energy
          to steel fabrication and apparel exports—have harnessed the power of
          Biz360 to reduce costs, boost revenue, and expand across
          borders.
        </Text>

        <Text className="italic text-gray-800 font-semibold mb-6">
          These are not just case studies. They are proof that digital
          transformation works—when it’s built for Bharat.
        </Text>
      </View>

      {/* Image + Buttons Row */}
      <View className="flex flex-col lg:flex-row justify-center items-start gap-6 max-w-[1100px] w-full">
        {/* Image Section */}
        <View className="w-full lg:w-2/3">
          <Image
            source={banr}
            resizeMode="cover"
            style={{
              width: "100%",
              height: 480,
              borderRadius: 12,
            }}
          />
        </View>

        {/* Gradient Buttons */}
        <View className="w-full lg:w-1/3 flex flex-col gap-3">
          {[
            "Agriculture",
            "Agriculture Tech",
            "Organic Agriculture",
            "Industrial Metal",
            "Textiles & Fabrics",
            "Construction & Infrastructure",
            "Apparel Manufacturing",
          ].map((item, index) => (
            <TouchableOpacity
              key={index}
              className="rounded-md py-2 px-4"
              activeOpacity={0.8}
              style={{
                backgroundColor: "transparent",
                overflow: "hidden",
              }}
            >
              {/* <View
                style={{
                  backgroundColor: "transparent",
                  borderRadius: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundImage: "linear-gradient(90deg, #ef4444, #2563eb)", // red → blue
                }}
              > */}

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
                <Text className="text-white text-center font-semibold">
                  {item}
                </Text>
              </LinearGradient>
              {/* <Text className="text-white text-center font-semibold">
                  {item}
                </Text> */}
              {/* </View> */}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default BizhubIndustries;
