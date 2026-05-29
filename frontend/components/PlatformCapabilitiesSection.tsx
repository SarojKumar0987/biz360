import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Dimensions, Text, TouchableOpacity, View } from "react-native";

const screenWidth = Dimensions.get("window").width;
const isDesktop = screenWidth > 1000;
const isTablet = screenWidth > 600 && screenWidth <= 1000;

const getColumns = () => {
  if (isDesktop) return "25%";
  if (isTablet) return "50%";
  return "100%";
};

const features = [
  {
    id: "b2b-network",
    title: "B2B Marketplace",
    desc: "Discover verified buyers, suppliers, and manufacturers across industries.",
    icon: "cart-outline",
  },
  {
    id: "storefront",
    title: "Digital Storefront",
    desc: "Create an SEO-optimized digital storefront to showcase your B2B catalog.",
    icon: "storefront-outline",
  },
  {
    id: "bidding",
    title: "Smart Bidding Engine",
    desc: "Raise RFQs, receive quotes, and compare vendor bids seamlessly.",
    icon: "create-outline",
  },
  {
    id: "invoicing",
    title: "Smart Invoicing",
    desc: "Generate GST-compliant invoices & integrate directly with Tally ERP.",
    icon: "document-text-outline",
  },
  {
    id: "payments",
    title: "Bharat Connect Payments",
    desc: "Enable interoperable B2B payments with real-time tracking.",
    icon: "flash-outline",
  },
  {
    id: "financing",
    title: "Invoice Financing",
    desc: "Unlock liquidity through supply chain financing via NBFC partners.",
    icon: "cash-outline",
  },
  {
    id: "biztrust",
    title: "BizTrust Engine",
    desc: "Assess buyer creditworthiness using AI risk scoring and history.",
    icon: "shield-checkmark-outline",
  },
  {
    id: "multi-entity",
    title: "Multi-Entity Control",
    desc: "Manage multiple GSTINs and branches from a single unified dashboard.",
    icon: "people-outline",
  },
];

const FeatureCard = ({ item }: any) => {
  const router = useRouter();
  const goToFeature = () => {
    router.replace(`/features?section=${item.id}`);
  };

  return (
    <View style={{ width: getColumns() }} className="p-3">
      <View className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-full">
        {/* icon */}
        <View className="w-12 h-12 bg-slate-100 rounded-xl items-center justify-center mb-4">
          <Ionicons name={item.icon} size={22} color="#0C477C" />
        </View>

        {/* title */}
        <Text className="text-[18px] font-bold text-slate-900 mb-2">
          {item.title}
        </Text>

        {/* desc */}
        <Text className="text-slate-600 text-[14px] leading-6 mb-4">
          {item.desc}
        </Text>

        {/* link */}
        <TouchableOpacity onPress={goToFeature}>
          <Text className="text-[#0C477C] font-bold">Know More →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const PlatformCapabilitiesSection = () => {
  return (
    <View className="bg-[#eef2f6] py-20 px-5 items-center">
      <View className="w-full max-w-[1200px]">
        {/* BADGE */}
        <View className="self-center bg-blue-50 border border-blue-100 px-5 py-2 rounded-full mb-6">
          <Text className="text-[#0C477C] text-xs font-extrabold tracking-[2px]">
            📚 PLATFORM CAPABILITIES
          </Text>
        </View>

        {/* HEADING */}
        <Text className="text-center text-[38px] leading-[48px] font-extrabold text-slate-900 mb-12">
          Powering Digital Trade &{" "}
          <Text className="text-[#b91c1c]">Growth</Text>
        </Text>

        {/* GRID */}
        <View className="flex-row flex-wrap">
          {features.map((item, index) => (
            <FeatureCard item={item} key={index} />
          ))}
        </View>

        {/* BUTTON */}
        <TouchableOpacity className="self-center mt-12 bg-[#0C477C] px-10 py-4 rounded-xl shadow-lg">
          <Text className="text-white font-bold text-[16px]">
            Explore All Features →
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PlatformCapabilitiesSection;
