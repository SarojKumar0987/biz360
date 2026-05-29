import React from "react";
import { Text, View } from "react-native";

const EmptyProgram = () => {
  return (
    <View className=" mt-10 items-center justify-center rounded-2xl bg-white px-5 py-8 shadow">
      <Text className="mb-2 text-lg font-semibold text-gray-900">
        No Program Found
      </Text>

      <Text className="text-center text-sm leading-6 text-gray-500">
        Currently there are no available programs to display.
      </Text>
    </View>
  );
};

export default EmptyProgram;
