/// ProgramSectionTitle.tsx

import React from "react";
import { Text, View } from "react-native";

const ProgramSectionTitle = ({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) => {
  return (
    <View className="mb-4">
      <Text className="text-2xl font-bold text-gray-800">{title}</Text>

      {subtitle ? (
        <Text className="mt-1 text-sm text-gray-500">{subtitle}</Text>
      ) : null}
    </View>
  );
};

export default ProgramSectionTitle;
