import img2 from "@/assets/images/better-pricing.png";
import img3 from "@/assets/images/pay-later.png";
import img5 from "@/assets/images/secure-transactions.png";
import img4 from "@/assets/images/smart-billing.png";
import {
  default as img1,
  default as img6,
} from "@/assets/images/trusted-vendor.png";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";

interface Service {
  icon: string;
  title: string;
  desc: string;
  imgSrc: any;
}

const services: Service[] = [
  {
    icon: "check-circle",
    title: "Verified Vendors & Quality Products",
    desc: "Connect with trusted manufacturers and wholesalers offering certified products at competitive rates.",
    imgSrc: img1,
  },
  {
    icon: "list-alt",
    title: "Bulk Buying at Better Prices",
    desc: "Maximize your savings by buying in bulk with top-rated suppliers and exclusive wholesale discounts.",
    imgSrc: img2,
  },
  {
    icon: "money",
    title: "Pay Later & Business Financing",
    desc: "Improve cash flow with flexible payments and business financing options to ensure your business never slows down.",
    imgSrc: img3,
  },
  {
    icon: "bar-chart",
    title: "Smart Billing & Inventory Tools",
    desc: "Simplify inventory management with automated tools for invoicing, stock tracking, and real-time updates.",
    imgSrc: img4,
  },
  {
    icon: "handshake-o",
    title: "Secure Transactions & Easy Communication",
    desc: "Ensure secure transactions and direct communication with verified sellers for smooth business operations.",
    imgSrc: img5,
  },
  {
    icon: "search",
    title: "Smart Solutions for Service Industries",
    desc: "Accelerate operations with tools tailored for consultants, logistics firms, and SMEs to scale efficiently.",
    imgSrc: img6,
  },
];

const ServicesSection: React.FC = () => {
  return (
    <ScrollView
      className="bg-white py-12 px-6"
      contentContainerStyle={{ alignItems: "center" }}
    >
      {/* Outer Container */}
      <View className="w-full max-w-[1100px] items-center">
        {/* Section Tag */}
        <View className="px-5 py-1.5 rounded-full bg-[#EDE6FF] mb-3">
          <Text className="text-sm font-semibold tracking-wider">
            <Text className="text-red-500">OUR </Text>
            <Text className="text-blue-500">SERVICES</Text>
          </Text>
        </View>

        {/* Section Header */}
        <Text className="text-3xl font-bold text-black mb-6 text-center leading-snug">
          Customized Business Solutions for Digital Growth & Success
        </Text>

        <View className="max-w-[750px] mb-10 px-4">
          <Text className="text-lg text-gray-700 text-center leading-relaxed">
            At Biz360, we provide tailored solutions to fuel your business
            growth through innovative strategies, from website development to
            business financing.
          </Text>
        </View>

        {/* Services Grid */}
        <View className="flex flex-wrap flex-row justify-center gap-6">
          {services.map((item, idx) => (
            <View
              key={idx}
              className="bg-white w-[100%] sm:w-[45%] lg:w-[30%] p-6 rounded-2xl shadow-md flex flex-col items-center"
            >
              {/* Icon */}
              <LinearGradient
                colors={["#e0464f", "#3f5ed4"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 9999,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text className="text-sm font-semibold tracking-wider">
                  <Image
                    source={item.imgSrc}
                    style={{ width: 30, height: 30 }}
                    resizeMode="contain"
                  />
                </Text>
              </LinearGradient>

              {/* Title */}
              <Text className="text-lg font-semibold text-black mb-3 text-center">
                {item.title}
              </Text>

              {/* Description */}
              <Text className="text-gray-600 text-sm text-center leading-relaxed mb-5">
                {item.desc}
              </Text>

              {/* Image */}
              {/* <Image
                source={{ uri: item.imgSrc }}
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 10,
                  marginBottom: 10,
                }}
                resizeMode="contain"
              /> */}

              {/* Discover More Button */}
              <TouchableOpacity className="bg-blue-500 text-white py-2 px-6 rounded-full mt-auto">
                <Text className="font-semibold text-sm">Discover More ›</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default ServicesSection;
