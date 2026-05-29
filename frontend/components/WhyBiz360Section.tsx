import { Ionicons } from "@expo/vector-icons";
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

const cards = [
  {
    title: "For Sellers",
    points: [
      "Access 15k+ buyers",
      "Increase orders via RFQs",
      "Faster digital payouts",
    ],
    color: "#3b82f6",
  },
  {
    title: "For Buyers",
    points: [
      "Discover verified suppliers",
      "Compare multiple bids",
      "60-day credit lines",
    ],
    color: "#22c55e",
  },
  {
    title: "For Financing",
    points: [
      "Bank & NBFC capital",
      "Invoice discounting",
      "Scale credit securely",
    ],
    highlight: true,
    color: "#60a5fa",
  },
  {
    title: "For Ecosystems",
    points: [
      "Private supply networks",
      "Targeted campaigns",
      "Connect trade & logistics",
    ],
    color: "#a855f7",
  },
];

const Card = ({ item }: any) => (
  <View style={{ width: getColumns() }} className="p-3">
    <View
      className={`rounded-2xl p-6 ${
        item.highlight
          ? "border border-blue-500 bg-[#0b223f]"
          : "border border-slate-700 bg-[#0f2747]"
      }`}
    >
      {item.highlight && (
        <View className="absolute right-4 -top-3 bg-blue-500 px-3 py-1 rounded-full">
          <Text className="text-white text-[10px] font-bold">HIGH IMPACT</Text>
        </View>
      )}

      <Text className="text-white text-xl font-bold mb-4">{item.title}</Text>

      {item.points.map((p: string, i: number) => (
        <View key={i} className="flex-row items-center mb-3">
          <Ionicons name="checkmark" size={18} color={item.color} />
          <Text className="text-slate-300 ml-2">{p}</Text>
        </View>
      ))}
    </View>
  </View>
);

const WhyBiz360Section = () => {
  return (
    <View className="bg-[#071a33] py-20 px-5 items-center">
      <View className="w-full max-w-[1200px]">
        {/* BADGE */}
        <View className="self-center bg-red-500/10 border border-red-500 px-5 py-2 rounded-full mb-6">
          <Text className="text-red-400 text-xs font-extrabold tracking-[2px]">
            🔥 WHY BIZ360
          </Text>
        </View>

        {/* HEADING */}
        <Text className="text-center text-[36px] leading-[48px] font-extrabold text-white mb-12">
          Built for Buyers, Sellers, Financing, {"\n"}
          and <Text className="text-red-500">Scalable Ecosystems</Text>
        </Text>

        {/* CARDS */}
        <View className="flex-row flex-wrap">
          {cards.map((item, index) => (
            <Card item={item} key={index} />
          ))}
        </View>

        {/* BUTTON */}
        <TouchableOpacity className="self-center mt-12 bg-[#1d4f82] px-10 py-4 rounded-xl">
          <Text className="text-white font-bold text-[16px]">
            Start Growing →
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default WhyBiz360Section;
