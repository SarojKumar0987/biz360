import { Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import aboutBiz360Gif from "../assets/gifs/about-biz360.gif";

const screenWidth = Dimensions.get("window").width;

const orbitItems = [
  {
    title: "Marketplace",
    icon: "storefront-outline",
    top: "5%",
    left: "50%",
  },
  {
    title: "Storefront",
    icon: "business-outline",
    top: "22%",
    right: "8%",
  },
  {
    title: "Bharat Connect",
    icon: "git-network-outline",
    top: "55%",
    right: "2%",
  },
  {
    title: "Invoicing",
    icon: "document-text-outline",
    bottom: "5%",
    right: "18%",
  },
  {
    title: "Secure Payments",
    icon: "card-outline",
    bottom: "5%",
    left: "18%",
  },
  {
    title: "Financing",
    icon: "trending-up-outline",
    top: "55%",
    left: "2%",
  },
  {
    title: "BizTrust",
    icon: "shield-checkmark-outline",
    top: "22%",
    left: "8%",
  },
];

const features = [
  "Manage digital trade, payments, and financing in one place",
  "Work securely with a 100% KYC-verified business network",
  "Automate GST-compliant invoicing and reconciliation",
  "Access supply chain financing and faster working capital",
];

const gifSize = screenWidth > 900 ? 500 : screenWidth * 0.9;

const AboutBiz360Section = () => {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        backgroundColor: "#fcfcff",
        paddingVertical: 90,
        paddingHorizontal: 20,
      }}
    >
      {/* TOP HEADER */}
      <View className="items-center">
        {/* BADGE */}
        <View className="bg-[#0C477C10] border border-[#0C477C20] px-4 py-2 rounded-full flex-row items-center">
          <Ionicons name="information-circle" size={14} color="#B52020" />

          <Text className="ml-2 text-[#0C477C] text-[11px] font-black tracking-[2px]">
            ABOUT BIZ360
          </Text>
        </View>

        {/* TITLE */}
        <Text className="text-center text-[34px] leading-[46px] font-extrabold text-slate-900 mt-7">
          We are building the commercial and financial {"\n"}
          bacbone of <Text className="text-[#B52020]">Indian Suppliers</Text>
        </Text>

        {/* SUBTITLE */}
        <Text className="text-center text-slate-500 text-[16px] leading-7 mt-5 max-w-[800px]">
          We help suppliers grow faster by combinjng demand generation, embedded
          finance an doperational intelligence in one unified platform.
        </Text>
      </View>

      {/* MAIN CONTENT */}
      <View
        className="mt-20"
        style={{
          flexDirection: screenWidth > 900 ? "row" : "column",
          alignItems: "center",
          justifyContent: "space-between",
          //   gap: 50,
        }}
      >
        {/* LEFT ORBIT */}
        <View
          style={{
            width: screenWidth > 900 ? "48%" : "100%",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* <AboutBiz360 /> */}

          <Image
            source={aboutBiz360Gif}
            resizeMode="contain"
            style={{
              width: gifSize,
              height: gifSize,
            }}
          />
        </View>

        {/* RIGHT CONTENT */}
        <View
          style={{
            width: screenWidth > 900 ? "48%" : "100%",
          }}
        >
          <Text className="text-[36px] leading-[46px] font-extrabold text-slate-900">
            A Unified Platform for Modern {"\n"}
            Business
          </Text>

          <Text className="text-slate-500 text-[16px] leading-8 mt-6">
            Biz360 replaces fragmented tools and manual processes with a single{" "}
            {"\n"}
            connected B2B SaaS system designed for real workflows.
          </Text>

          {/* FEATURES */}
          <View className="mt-10 gap-5">
            {features.map((item, index) => (
              <View key={index} className="flex-row items-start">
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 999,
                    backgroundColor: index % 2 === 0 ? "#dbeafe" : "#dcfce7",
                    justifyContent: "center",
                    alignItems: "center",
                    marginTop: 2,
                  }}
                >
                  <Ionicons
                    name="checkmark"
                    size={16}
                    color={index % 2 === 0 ? "#2563eb" : "#16a34a"}
                  />
                </View>

                <Text className="ml-4 text-slate-700 text-[16px] leading-7 flex-1">
                  {item}
                </Text>
              </View>
            ))}
          </View>

          {/* BUTTON */}
          <TouchableOpacity
            activeOpacity={0.9}
            style={{
              marginTop: 40,
              backgroundColor: "#0C477C",
              paddingVertical: 18,
              paddingHorizontal: 30,
              borderRadius: 14,
              alignSelf: "flex-start",
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Text className="text-white font-bold text-[15px] mr-2">
              Explore Platform
            </Text>

            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

export default AboutBiz360Section;
