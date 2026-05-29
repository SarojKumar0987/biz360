import { FontAwesome5 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

interface UseCase {
  icon: string;
  title: string;
  desc: string;
  cta: string;
}

const useCases: UseCase[] = [
  {
    icon: "industry",
    title: "Manufacturers & Industrial Units",
    desc: "Showcase your product catalog, reach verified buyers, and manage bulk orders efficiently. Bizhub simplifies procurement, pricing, and supply chain coordination — perfect for scaling operations.",
    cta: "Drive Efficiency & Growth ›",
  },
  {
    icon: "truck-loading",
    title: "Distributors & Wholesalers",
    desc: "Easily manage high-volume sales, track inventory, and connect with national buyers. With real-time updates and flexible tools, reduce overhead and expand distribution channels.",
    cta: "Sell More, Hassle-Free ›",
  },
  {
    icon: "store",
    title: "Retailers & Shop Owners",
    desc: "Access wholesale prices, purchase on credit, and automate inventory restocking. Whether you run a small store or a growing chain, stay competitive with digital sourcing tools.",
    cta: "Power Your Local Store Digitally ›",
  },
  {
    icon: "shipping-fast",
    title: "Logistics & Supply Chain Companies",
    desc: "Streamline delivery, manage dispatches, and coordinate vendors efficiently. Reduce delays, enhance visibility, and simplify logistics management across your network.",
    cta: "Simplify Delivery Networks ›",
  },
  {
    icon: "rocket",
    title: "Tech Startups & Digital-First Brands",
    desc: "Launch faster with our web, SEO, and sourcing support. Scale operations, automate backend processes, and build a strong digital presence for sustainable growth.",
    cta: "Fuel Your Startup Journey ›",
  },
  {
    icon: "hand-holding-usd",
    title: "Financial Service Providers & Consultants",
    desc: "Support MSMEs with invoice financing, credit tools, and secure payment systems. Manage client onboarding and deliver reliable, value-driven financial solutions.",
    cta: "Digitize B2B Lending with Confidence ›",
  },
];

const IndustryUseCases: React.FC = () => {
  return (
    <ScrollView
      className="bg-white py-16 px-6"
      contentContainerStyle={{ alignItems: "center" }}
    >
      {/* Outer Container */}
      <View className="w-full max-w-[1100px] items-center">
        {/* Section Tag */}
        <View className="px-5 py-1.5 rounded-full bg-[#EDE6FF] mb-3">
          <Text className="text-sm font-semibold tracking-wider text-gray-700">
            INDUSTRY <Text className="text-blue-600">USE CASES</Text>
          </Text>
        </View>

        {/* Heading */}
        <Text className="text-3xl font-bold text-black mb-4 text-center leading-snug">
          Empowering India’s Key Industries with Smart B2B Solutions
        </Text>

        {/* Subheading */}
        <View className="max-w-[750px] mb-12 px-4">
          <Text className="text-gray-600 text-center leading-relaxed text-base">
            Biz360 supports a diverse range of industries with tailored services
            designed to streamline operations, improve sourcing efficiency, and
            enable digital growth. Whether you’re a manufacturer, retailer, or
            financial consultant — our platform is built to support your goals.
          </Text>
        </View>

        {/* Cards Grid */}
        <View className="flex flex-wrap flex-row justify-center gap-6">
          {useCases.map((item, idx) => (
            <View
              key={idx}
              className="bg-white w-[100%] sm:w-[45%] lg:w-[30%] p-6 rounded-2xl shadow-md items-center"
            >
              {/* Icon */}
              {/* <View className="bg-gradient-to-br from-red-500 to-blue-500 p-4 rounded-full mb-4 shadow-md">
                <FontAwesome5 name={item.icon as any} size={24} color="white" />
              </View> */}

              <LinearGradient
                colors={["#e0464f", "#3f5ed4"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  paddingVertical: 12,
                  paddingHorizontal: 14,
                  borderRadius: 9999,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FontAwesome5 name={item.icon as any} size={24} color="white" />
              </LinearGradient>

              {/* Title */}
              <Text className="text-lg font-semibold text-gray-900 mb-2 text-center">
                {item.title}
              </Text>

              {/* Description */}
              <Text className="text-gray-600 text-sm text-center mb-4 leading-relaxed">
                {item.desc}
              </Text>

              {/* CTA */}
              <TouchableOpacity className="flex-row items-center justify-center">
                <Text className="text-sm font-semibold text-blue-600">
                  {item.cta}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default IndustryUseCases;
