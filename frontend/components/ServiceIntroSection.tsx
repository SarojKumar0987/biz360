import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Image, Platform, Text, View } from "react-native";

interface SectionProps {
  badge: string;
  heading1: string;
  description1: string;
  heading2: string;
  description2: string;
  image: any;
}

const ServiceIntroSection: React.FC<SectionProps> = ({
  badge,
  heading1,
  description1,
  heading2,
  description2,
  image,
}) => {
  return (
    <View className="w-full bg-white py-16 px-6 items-center">
      {/* MAIN CONTENT CONTAINER */}
      <View className="max-w-[1200px] w-full flex-col lg:flex-row flex items-center lg:items-start justify-between gap-10">
        {/* LEFT SIDE CONTENT */}
        <View className="flex-1">
          {/* Badge */}
          <View className="px-4 py-1.5 rounded-full self-start mb-4">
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
              <Text className="text-[12px] tracking-wide font-semibold text-[#EDE6FF]">
                {badge}
              </Text>
            </LinearGradient>
          </View>

          {/* Heading 1 */}
          <Text className="text-[25px] lg:text-[40px] font-extrabold text-black leading-tight mb-4">
            {heading1}
          </Text>

          {/* Paragraph 1 */}
          <Text className="text-gray-600 text-[15px] lg:text-[17px] leading-7 mb-8">
            {description1}
          </Text>
        </View>

        {/* RIGHT SIDE IMAGE */}
        <View className="flex-1 w-full items-center lg:items-end">
          <Image
            source={image}
            resizeMode="contain"
            style={{
              width: Platform.OS === "web" ? 450 : 300,
              height: Platform.OS === "web" ? 320 : 220,
              borderRadius: 12,
            }}
          />
        </View>
      </View>

      <View className="max-w-[1200px] flex items-center mt-14">
        {/* Heading 2 */}
        <Text className="text-[28px] lg:text-[26px] font-extrabold text-black text-center max-w-[850px] leading-tight mb-4">
          {heading2}
        </Text>

        {/* Paragraph 2 */}
        <Text className="text-gray-600 text-[15px] lg:text-[17px] leading-7 text-center max-w-[850px] px-1">
          {description2}
        </Text>
      </View>
    </View>
  );
};

export default ServiceIntroSection;
