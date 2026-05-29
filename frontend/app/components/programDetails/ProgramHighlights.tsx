/// ProgramHighlights.tsx

import React from "react";
import { Text, View } from "react-native";

import ProgramSectionTitle from "./ProgramSectionTitle";

const ProgramHighlights = ({ highlights }: { highlights: string[] }) => {
  return (
    <View className="mx-4 mt-4 rounded-[24px] border border-[#E5E7EB] bg-white p-5">
      <ProgramSectionTitle title="Program Highlights" />

      <View className="gap-y-5">
        {highlights?.map((item, index) => (
          <View key={index} className="flex-row items-center">
            <View className="h-3 w-3 rounded-full bg-[#16A34A]" />

            <Text className="ml-4 text-base text-[#374151]">{item}</Text>
          </View>
        ))}

        {!highlights?.length && (
          <>
            <Text className="text-base text-gray-600">
              • Flexible financing
            </Text>

            <Text className="text-base text-gray-600">• Quick approval</Text>
          </>
        )}
      </View>
    </View>
  );
};

export default ProgramHighlights;
