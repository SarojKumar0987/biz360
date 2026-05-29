import { FontAwesome } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Image,
  Linking,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import bizhubLogo from "../assets/images/bizhub-india-logo.png";

const Footer = () => {
  const menuItems = ["Home", "About Us", "Services", "Contact Us", "FAQs"];
  const services = [
    "Verified Vendors",
    "Bulk Buying Deals",
    "Auto Billing & Stocks",
    "Secure & Easy Payments",
    "Smart Search Tools",
  ];

  return (
    <View className="bg-[#0a0a0a] py-10">
      <ScrollView
        contentContainerStyle={{ maxWidth: 1200, alignSelf: "center" }}
        className="px-4 sm:px-6 lg:px-8 pb-10" // Add padding-bottom to prevent content cutoff
      >
        <View className="flex flex-col lg:flex-row justify-between space-y-10 lg:space-y-0 lg:space-x-10">
          {/* Logo & Description */}
          <View className="flex-1 flex justify-center lg:justify-start items-center lg:items-start">
            <Image
              source={bizhubLogo}
              className="mb-4"
              resizeMode="contain"
              style={{ width: 140, height: 40 }}
            />
            <Text className="text-gray-300 text-sm leading-relaxed text-center lg:text-left">
              At Biz360, we connect businesses with trusted vendors and
              offer solutions for bulk buying, invoicing, inventory, and
              AI-powered tools to save time, reduce errors, and boost
              profitability.
            </Text>

            {/* Social Icons */}
            <View className="flex-row mt-5 space-x-4 justify-center lg:justify-start p-4 lg:p-2 gap-4 lg:gap-0">
              <TouchableOpacity
                className="border border-gray-500 p-2 rounded-full"
                onPress={() => Linking.openURL("#")}
              >
                <FontAwesome name="facebook" size={20} color="white" />
              </TouchableOpacity>
              <TouchableOpacity
                className="border border-gray-500 p-2 rounded-full"
                onPress={() => Linking.openURL("#")}
              >
                <FontAwesome name="instagram" size={20} color="white" />
              </TouchableOpacity>
              <TouchableOpacity
                className="border border-gray-500 p-2 rounded-full"
                onPress={() => Linking.openURL("#")}
              >
                <FontAwesome name="linkedin" size={20} color="white" />
              </TouchableOpacity>
              <TouchableOpacity
                className="border border-gray-500 p-2 rounded-full"
                onPress={() => Linking.openURL("#")}
              >
                <FontAwesome name="twitter" size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Quick Links */}
          <View className="flex-1">
            <Text className="text-white font-semibold text-lg mb-3 text-center lg:text-left">
              Quick Links
            </Text>
            {menuItems.map((item, idx) => (
              <Text
                key={idx}
                className="text-gray-300 text-sm mb-1 text-center lg:text-left"
              >
                {item}
              </Text>
            ))}
          </View>

          {/* Services */}
          <View className="flex-1">
            <Text className="text-white font-semibold text-lg mb-3 text-center lg:text-left">
              Services
            </Text>
            {services.map((item, idx) => (
              <Text
                key={idx}
                className="text-gray-300 text-sm mb-1 text-center lg:text-left"
              >
                {item}
              </Text>
            ))}
          </View>

          {/* Subscribe Section */}
          <View className="flex-1">
            <Text className="text-white font-semibold text-lg mb-3 text-center lg:text-left">
              Stay in the Loop
            </Text>
            <Text className="text-gray-300 text-sm mb-4 text-center lg:text-left">
              Stay ahead of the competition! Get the latest updates and offers.
            </Text>
            <View className="flex-row w-full items-center justify-center lg:justify-start space-x-2">
              <TextInput
                placeholder="Enter your email"
                placeholderTextColor="#999"
                className="bg-[#1c1c1c] text-white text-sm px-4 py-3 rounded-full flex-1 border border-gray-700"
              />
              <TouchableOpacity>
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
                  <Text className="text-sm font-semibold text-white">
                    Subscribe
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Text */}
      <View className="border-t border-gray-700 pt-6 text-center">
        <Text className="text-white font-semibold text-center">
          Antworks Financial Buddy Technologies Private Limited
        </Text>
        <Text className="text-gray-400 mt-1 text-center">
          Registered office: UL-03, Eros EF3 Mall, Sector-20 A, Mathura Road,
          Faridabad, 121001, Haryana
        </Text>
        <Text className="text-gray-400 mt-1 text-center">
          Corporate Address: B-1, 462-463, Spaze I-Tech Park, Sector 49,
          Gurgaon, 122018, Haryana
        </Text>
        <Text className="text-gray-400 mt-3 text-center">
          Copyright © 2024-2025{" "}
          <Text className="text-red-500">Biz360.</Text> All Rights
          Reserved
        </Text>
      </View>
    </View>
  );
};

export default Footer;
