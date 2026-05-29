import wipImg from "@/assets/images/wip/workinprogress.png";
import { useRouter } from "expo-router";
import React from "react";
import {
  Image,
  Text,
  TouchableOpacity,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native";

const WIPPage: React.FC = () => {
  const router = useRouter();
  const theme = useColorScheme();
  const { width } = useWindowDimensions();

  return (
    <View className={`flex-1 items-center justify-center px-4 py-10 mt-8`}>
      <Image
        source={wipImg}
        resizeMode="contain"
        style={{ width: Math.min(width * 0.7, 320), height: 220 }}
        className="mb-6 rounded-2xl"
      />

      <Text
        className={`text-center font-bold mb-3 ${
          width > 768 ? "text-4xl" : "text-3xl"
        } ${"text-gray-800"}`}
      >
        🚧 Work In Progress
      </Text>

      <Text
        className={`text-center max-w-md leading-6 ${
          width > 768 ? "text-base" : "text-sm"
        } ${"text-gray-600"}`}
      >
        This page is currently under development. We’re working hard to finish
        it soon!
      </Text>
      <TouchableOpacity
        className={`mt-6 bg-blue-600 px-5 py-3 rounded-lg`}
        onPress={() => {
          // Navigate back to dashboard or home
          router.back();
        }}
      >
        <Text className="text-white font-medium">Go Back</Text>
      </TouchableOpacity>
    </View>
  );
};

export default WIPPage;
