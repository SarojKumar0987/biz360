import { Entypo, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const InfoCard = ({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) => {
  return (
    <View
      className="
        w-full 
        bg-white 
        rounded-xl 
        border border-gray-200 
        shadow-sm
        px-5 py-4
        flex items-center
        lg:w-1/3
        lg:px-6 lg:py-6
        lg:min-h-[220px]
        lg:justify-center
      "
    >
      <LinearGradient
        colors={["#e0464f", "#3f5ed4"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{
          padding: 12,
          borderRadius: 9999,
          marginBottom: 10,
        }}
      >
        {icon}
      </LinearGradient>

      <Text className="text-base font-semibold text-gray-900 text-center mb-1">
        {title}
      </Text>

      <Text className="text-sm text-gray-500 text-center leading-5">
        {description}
      </Text>
    </View>
  );
};

/* ---------- MAIN SECTION ---------- */
const ContactSection = () => {
  return (
    <ScrollView
      className="bg-white"
      contentContainerStyle={{
        paddingVertical: 32,
        paddingHorizontal: 16,
      }}
    >
      {/* INFO CARDS */}
      <View className="w-full max-w-[1100px] self-center gap-4 lg:flex-row">
        <InfoCard
          icon={<Entypo name="location-pin" size={24} color="white" />}
          title="Our Location"
          description="B-3, 326, Spaze I-Tech Park, Sector 49, Gurgaon, Haryana"
        />

        <InfoCard
          icon={<Entypo name="mail" size={22} color="white" />}
          title="Email Address"
          description="support@antworksmoney.com"
        />

        <InfoCard
          icon={<Feather name="phone" size={22} color="white" />}
          title="Phone Number"
          description="+0124-6526008"
        />
      </View>

      {/* CONTACT FORM */}
      <View className="mt-12 w-full max-w-[700px] self-center items-center">
        <Text className="text-xs font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500 uppercase mb-1 tracking-widest">
          Contact
        </Text>

        <Text className="text-2xl font-bold text-black mb-6">Get in Touch</Text>

        {/* Inputs */}
        <View className="w-full gap-3 mb-4 lg:flex-row">
          <TextInput
            placeholder="Your name"
            placeholderTextColor="#6b7280"
            className="flex-1 px-4 py-3 border border-gray-200 rounded-full text-gray-800 bg-white"
          />

          <TextInput
            placeholder="Your email"
            placeholderTextColor="#6b7280"
            className="flex-1 px-4 py-3 border border-gray-200 rounded-full text-gray-800 bg-white"
          />
        </View>

        <TextInput
          placeholder="Type message"
          placeholderTextColor="#6b7280"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          className="w-full px-4 py-3 border border-gray-200 rounded-2xl text-gray-800 bg-white mb-6"
        />

        <TouchableOpacity activeOpacity={0.9} className="w-full">
          <LinearGradient
            colors={["#e0464f", "#3f5ed4"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              paddingVertical: 14,
              borderRadius: 9999,
              alignItems: "center",
            }}
          >
            <Text className="text-white font-semibold text-sm">
              Send Message
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default ContactSection;
