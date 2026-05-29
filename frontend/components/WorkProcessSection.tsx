import img3 from "@/assets/images/negotiate.png";
import img5 from "@/assets/images/order.png";
import img1 from "@/assets/images/register.png";
import img4 from "@/assets/images/transactions.png";
import img2 from "@/assets/images/verified-suppliers.png";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Image, Text, View } from "react-native";

const steps = [
  {
    icon: img1,
    title: "Step 1:",
    desc: "Register as a Vendor, Buyer, or Seller",
  },
  {
    icon: img2,
    title: "Step 2:",
    desc: "Explore Verified Suppliers & Quality Products",
  },
  {
    icon: img3,
    title: "Step 3:",
    desc: "Negotiate & Finalize Your Deals",
  },
  {
    icon: img4,
    title: "Step 4:",
    desc: "Use Credit-Based Transactions & Financing",
  },
  {
    icon: img5,
    title: "Step 5:",
    desc: "Seamless Order Processing & Invoicing",
  },
];

const WorkProcessSection: React.FC = () => {
  return (
    <View className="bg-[#0c0c1d] py-16 px-6 items-center">
      {/* Section Label */}
      <View className="px-5 py-1.5 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 mb-4">
        <Text className="text-sm font-semibold tracking-wider text-white">
          WORK PROCESS
        </Text>
      </View>

      {/* Heading */}
      <Text className="text-3xl font-bold text-white text-center mb-4">
        How Our Platform Works – A Simple Step-by-Step Breakdown
      </Text>

      {/* Subheading */}
      <Text className="text-gray-400 text-center max-w-[700px] mb-10 leading-relaxed">
        Our platform simplifies your business operations with an easy,
        step-by-step process. From signing up to connecting with verified
        vendors, we guide you through each stage. Enjoy secure transactions,
        efficient tools, and seamless communication every step of the way.
      </Text>

      {/* Steps Grid */}
      <View className="flex flex-wrap flex-row justify-center max-w-[1100px] gap-x-8 gap-y-10">
        {steps.map((step, idx) => (
          <View
            key={idx}
            className="w-[90%] sm:w-[45%] lg:w-[30%] items-center text-center"
          >
            {/* <View className="bg-gradient-to-r from-red-500 to-blue-500 p-4 rounded-full mb-4">
                            <Image
                                source={{ uri: step.icon }}
                                style={{ width: 60, height: 60 }}
                                resizeMode="contain"
                            />
                        </View> */}

            <LinearGradient
              colors={["#e0464f", "#3f5ed4"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                paddingVertical: 16,
                paddingHorizontal: 16,
                borderRadius: 9999,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text className="text-sm font-semibold tracking-wider">
                <Image
                  source={step.icon}
                  style={{ width: 60, height: 60 }}
                  resizeMode="contain"
                />
              </Text>
            </LinearGradient>

            <Text className="text-lg font-semibold text-white mb-1">
              {step.title}
            </Text>

            <Text className="text-white text-base font-medium">
              {step.desc}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default WorkProcessSection;
