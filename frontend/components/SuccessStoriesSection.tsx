import React from "react";
import { Dimensions, Text, TouchableOpacity, View } from "react-native";

const screenWidth = Dimensions.get("window").width;
const isDesktop = screenWidth > 900;
const isTablet = screenWidth > 600 && screenWidth <= 900;

const Card = ({ tag, title, desc, highlight }: any) => (
  <View className="bg-white rounded-2xl p-7 shadow-sm border border-slate-200 mb-5 w-full max-w-[360px]">
    {/* TAG */}
    <View className="bg-slate-100 px-3 py-1 rounded-md self-start mb-4">
      <Text className="text-slate-500 text-xs font-bold tracking-wide">
        {tag}
      </Text>
    </View>

    {/* TITLE */}
    <Text className="text-[18px] font-bold text-slate-900 mb-3 leading-6">
      {title}
    </Text>

    {/* DESC */}
    <Text className="text-slate-600 text-[14px] leading-6 mb-4">{desc}</Text>

    {/* HIGHLIGHT */}
    <Text className="text-[#c81e1e] font-extrabold text-[16px] mb-4">
      {highlight}
    </Text>

    <TouchableOpacity>
      <Text className="text-[#1f4f7a] font-semibold">View Case Study →</Text>
    </TouchableOpacity>
  </View>
);

const SuccessStoriesSection = () => {
  return (
    <View className="bg-[#f4f7fb] py-16 px-5 items-center">
      <View className="w-full max-w-[1100px] items-center">
        {/* BADGE */}
        <View className="bg-slate-200 px-5 py-2 rounded-full mb-6">
          <Text className="text-slate-700 text-xs font-bold tracking-[2px]">
            📄 SUCCESS STORIES
          </Text>
        </View>

        {/* HEADING */}
        <Text className="text-center text-[34px] leading-[44px] font-extrabold text-slate-900 mb-12">
          Real Results from{" "}
          <Text className="text-[#c81e1e]">Real Businesses</Text>
        </Text>

        {/* CARDS */}
        <View
          className={`w-full ${
            isDesktop
              ? "flex-row justify-between"
              : isTablet
                ? "flex-row flex-wrap justify-center"
                : "flex-col"
          }`}
        >
          <Card
            tag="MANUFACTURING"
            title="Improving Cash Flow for Steel Supplier"
            desc="Reduced payment delays and improved liquidity using invoice financing."
            highlight="40% Faster Payments"
          />

          <Card
            tag="FMCG DISTRIBUTION"
            title="Scaling Order Volume with RFQ System"
            desc="Increased order volume leveraging RFQ-based procurement network."
            highlight="2X Order Growth"
          />

          <Card
            tag="AGRICULTURE"
            title="Efficient Procurement for Agro Business"
            desc="Streamlined sourcing using structured bidding and verified suppliers."
            highlight="30% Cost Optimization"
          />
        </View>
      </View>
    </View>
  );
};

export default SuccessStoriesSection;
