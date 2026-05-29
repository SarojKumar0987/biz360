import React from "react";
import { ScrollView, Text, View } from "react-native";

interface CaseStudyCardProps {
  title: string;
  sector: string;
  sectorColor?: string;
  location: string;
  locationColor?: string;
  paragraphs: string[];
}

const CustomCard: React.FC<CaseStudyCardProps> = ({
  title,
  sector,
  sectorColor = "#2563EB", // blue
  location,
  locationColor = "#DC2626", // red
  paragraphs,
}) => {
  return (
    <ScrollView
      contentContainerStyle={{ alignItems: "center" }}
      className="bg-white py-8 px-4"
    >
      <View className="w-full max-w-[1100px]"
        style={{
          marginVertical: 20,
        }}

      >
        {/* Title */}
        <Text className="text-2xl lg:text-3xl font-extrabold text-gray-900 mb-2 leading-snug">
          {title}
        </Text>

        {/* Sector and Location */}
        <View className="flex flex-row flex-wrap mb-5">
          <Text className="text-base font-semibold text-gray-800">
            Sector:{" "}
            <Text style={{ color: sectorColor }} className="font-medium">
              {sector}
            </Text>
          </Text>
          <Text className="text-base font-semibold text-gray-800 mx-2">|</Text>
          <Text className="text-base font-semibold text-gray-800">
            Location:{" "}
            <Text style={{ color: locationColor }} className="font-medium">
              {location}
            </Text>
          </Text>
        </View>

        {/* Paragraphs */}
        <View className="space-y-4">
          {paragraphs.map((para, index) => (
            <Text
              key={index}
              className="text-gray-600 text-base leading-6 lg:leading-7"
            >
              {para}
            </Text>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default CustomCard;