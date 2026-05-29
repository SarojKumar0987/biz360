import React from "react";
import { View, Text } from "react-native";

export default function StepperComponent({ currentStep, steps }: any) {
  return (
    <View className="mb-6">
      {/* STEP BARS */}
      <View className="flex-row items-center space-x-2 mb-3">
        {steps.map((_: any, i: number) => (
          <View
            key={i}
            className={`h-2 w-10 rounded-full ${
              i <= currentStep ? "bg-blue-600" : "bg-gray-200"
            }`}
          />
        ))}
      </View>

      {/* STEP TEXT */}
      <Text className="text-xl font-bold text-gray-800">
        Step {currentStep + 1} of {steps.length}
      </Text>
    </View>
  );
}
