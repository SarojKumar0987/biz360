import {
    default as icon1,
    default as icon2,
    default as icon3,
} from "@/assets/images/graph.png";
import React from "react";
import { Dimensions, Image, Text, TouchableOpacity, View } from "react-native";

const { width } = Dimensions.get("window");

let cardWidth = 215; // mobile default

if (width >= 1200) {
  cardWidth = (width - 80) / 3; // laptop – 3 cards
} else if (width >= 992) {
  cardWidth = (width - 70) / 3; // large tablet – 3 cards
} else if (width >= 768) {
  cardWidth = (width - 60) / 2; // tablet – 2 cards
}

const cards = [
  {
    id: 1,
    icon: icon1,
    title: "Industrial Bulk Discounts",
    desc: "Unlock massive savings on large quantity industrial supplies. Perfect for enterprise procurement.",
    btn: "View Bulk Deals",
    btnColor: "#6D28D9",
    bg: "#F3F0FF",
  },
  {
    id: 2,
    icon: icon2,
    title: "Exclusive New Product Access",
    desc: "Be the first to access cutting-edge tools and materials before they hit the general market.",
    btn: "Explore Pre-Orders",
    btnColor: "#D946EF",
    bg: "#FFFFFF",
  },
  {
    id: 3,
    icon: icon3,
    title: "Seasonal Procurement Deals",
    desc: "Special limited-time offers on essential seasonal supplies and equipment.",
    btn: "Shop Seasonal Offers",
    btnColor: "#6D28D9",
    outline: true,
    bg: "#FFFFFF",
  },
];

const OffersPromotions = () => {
  return (
    <View className="px-4 py-6">
      {/* Header */}
      <View className="flex-row justify-between items-center mb-6">
        <Text className="text-2xl font-bold text-gray-900">
          Offers & Promotions
        </Text>
        <Text className="text-purple-600 font-medium">View all</Text>
      </View>

      {/* Cards Grid */}
      <View
        className="flex-row flex-wrap"
        style={{ columnGap: 16, rowGap: 18 }}
      >
        {cards.map((item) => (
          <View
            key={item.id}
            style={{
              width: cardWidth,
              backgroundColor: item.bg,
              padding: 20,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: "#E5E7EB",
              shadowColor: "#000",
              shadowOpacity: 0.06,
              shadowRadius: 6,
              shadowOffset: { height: 3, width: 0 },
            }}
          >
            <Image
              source={item.icon}
              style={{ width: 35, height: 35, marginBottom: 15 }}
              resizeMode="contain"
            />

            <Text className="text-lg font-semibold text-gray-900 mb-2">
              {item.title}
            </Text>

            <Text className="text-gray-600 leading-5 mb-5">{item.desc}</Text>

            <TouchableOpacity
              style={{
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: item.outline ? "transparent" : item.btnColor,
                borderWidth: item.outline ? 2 : 0,
                borderColor: item.outline ? item.btnColor : "transparent",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: item.outline ? item.btnColor : "white",
                  fontWeight: "600",
                }}
              >
                {item.btn}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  );
};

export default OffersPromotions;
