import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Text, View } from "react-native";

interface ContactHeadingProps {
  title: string;
  content: string;
}

const ContactHeading: React.FC<ContactHeadingProps> = ({ title, content }) => {
  return (
    <View className="bg-[#F6F3FF] py-20 w-full items-center justify-center mt-16">
      {/* Contact pill */}
      <View className="px-5 py-1.5 rounded-full mb-3">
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
          <Text className="text-sm font-semibold tracking-wider">
            <Text className="text-[#EDE6FF]">{title}</Text>
          </Text>
        </LinearGradient>
      </View>

      {/* Main heading */}
      <Text className="text-3xl lg:text-4xl font-bold text-black">
        {content}
      </Text>
    </View>
  );
};

export default ContactHeading;
