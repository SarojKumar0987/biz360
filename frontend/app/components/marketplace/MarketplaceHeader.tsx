import React from "react";

import { Dimensions, Image, Text, TouchableOpacity, View } from "react-native";

import { Ionicons, MaterialIcons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

const MarketplaceHeroCard = () => {
  return (
    <View
      className="
        px-6
        mt-12
      "
    >
      <View
        className="
          bg-white
          rounded-[36px]
          overflow-hidden
          border
          border-slate-200
          flex-row
          relative
        "
        style={{
          minHeight: 420,

          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 6,
          },

          shadowOpacity: 0.05,
          shadowRadius: 18,
          elevation: 5,
        }}
      >
        {/* LEFT SIDE */}
        <View
          className="
            flex-1
            justify-center
            px-16
            py-14
          "
        >
          {/* BADGE */}
          <View
            className="
              self-start
              bg-slate-50
              border
              border-slate-200
              rounded-full
              px-5
              py-2
              flex-row
              items-center
              mb-3
            "
          >
            <View className="w-2 h-2 rounded-full bg-[#0C477C] mr-3" />

            <Text
              className="
                text-[#0C477C]
                font-black
                text-[11px]
                tracking-[1.5px]
                uppercase
              "
            >
              Direct From Mill
            </Text>
          </View>

          {/* TITLE */}
          <Text
            className="
              text-[32px]
              leading-[74px]
              font-black
              text-slate-900
              max-w-[600px]
            "
          >
            Export Grade <Text className="text-[#0C477C]">Basmati</Text>
          </Text>

          {/* DESC */}
          <Text
            className="
              text-slate-500
              text-[16px]
              leading-8
              mt-3
              max-w-[560px]
            "
          >
            Connect with Haryana and Punjab's largest verified rice mills for
            immediate dispatch and wholesale pricing.
          </Text>

          {/* BUTTON */}
          <TouchableOpacity
            activeOpacity={0.9}
            className="
              mt-10
              bg-slate-950
              self-start
              h-[58px]
              px-8
              rounded-2xl
              flex-row
              items-center
              justify-center
            "
            style={{
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 4,
              },

              shadowOpacity: 0.14,
              shadowRadius: 10,
              elevation: 5,
            }}
          >
            <Text
              className="
                text-white
                font-black
                text-[13px]
              "
            >
              Explore Collection
            </Text>

            <Ionicons
              name="arrow-forward"
              size={16}
              color="#fff"
              style={{
                marginLeft: 10,
              }}
            />
          </TouchableOpacity>
        </View>

        {/* RIGHT SIDE */}
        <View className="flex-1 relative">
          {/* IMAGE */}
          <Image
            source={{
              uri: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=1200&q=80",
            }}
            className="
              w-full
              h-full
            "
            resizeMode="cover"
          />

          {/* GRADIENT */}
          <View
            className="
              absolute
              inset-0
              bg-gradient-to-r
              from-transparent
              via-transparent
              to-black/10
            "
          />

          {/* PULSE DOTS */}
          <View
            className="
              absolute
              top-[28%]
              right-[24%]
              w-6
              h-6
              rounded-full
              bg-white
              border-[3px]
              border-[#0C477C]
            "
          />

          <View
            className="
              absolute
              top-[52%]
              left-[48%]
              w-6
              h-6
              rounded-full
              bg-white
              border-[3px]
              border-[#0C477C]
            "
          />

          {/* TOP SUPPLIER BADGE */}
          <View
            className="
              absolute
              bottom-6
              right-6
              bg-white
              rounded-2xl
              px-5
              h-[48px]
              flex-row
              items-center
              border
              border-slate-200
            "
            style={{
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 3,
              },

              shadowOpacity: 0.08,
              shadowRadius: 10,
              elevation: 4,
            }}
          >
            <MaterialIcons name="star" size={18} color="#fbbf24" />

            <Text
              className="
                text-slate-900
                font-black
                text-[13px]
                ml-2
              "
            >
              Top Suppliers
            </Text>
          </View>
        </View>

        {/* LEFT ARROW */}
        <TouchableOpacity
          className="
            absolute
            left-4
            top-1/2
            -translate-y-1/2
            w-14
            h-14
            rounded-full
            bg-white
            items-center
            justify-center
            border
            border-slate-200
          "
          style={{
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 4,
            },

            shadowOpacity: 0.08,
            shadowRadius: 12,
            elevation: 5,
          }}
        >
          <Ionicons name="chevron-back" size={22} color="#0f172a" />
        </TouchableOpacity>

        {/* RIGHT ARROW */}
        <TouchableOpacity
          className="
            absolute
            right-4
            top-1/2
            -translate-y-1/2
            w-14
            h-14
            rounded-full
            bg-white
            items-center
            justify-center
            border
            border-slate-200
          "
          style={{
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 4,
            },

            shadowOpacity: 0.08,
            shadowRadius: 12,
            elevation: 5,
          }}
        >
          <Ionicons name="chevron-forward" size={22} color="#0f172a" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default MarketplaceHeroCard;
