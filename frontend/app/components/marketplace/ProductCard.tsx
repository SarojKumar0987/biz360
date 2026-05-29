import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";

const ProductCard = ({ item }: any) => {
  return (
    <TouchableOpacity
      activeOpacity={0.92}
      className="
        w-[260px]
        bg-white
        rounded-[10px]
        overflow-hidden
        mr-5
        border
        border-slate-200
      "
      style={{
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 8,
        },
        shadowOpacity: 0.08,
        shadowRadius: 20,
        elevation: 8,
      }}
    >
      {/* IMAGE */}
      <View className="relative">
        <Image
          source={{ uri: item.image }}
          className="w-full h-[190px]"
          resizeMode="cover"
        />

        {/* BADGE */}
        <View className="absolute top-4 left-4 bg-emerald-500 px-3 py-1 rounded-full flex-row items-center">
          <Ionicons name="shield-checkmark" size={12} color="white" />

          <Text className="text-white text-[10px] font-bold ml-1">
            VERIFIED
          </Text>
        </View>

        {/* MOQ */}
        <View className="absolute bottom-4 right-4 bg-black/70 px-3 py-1 rounded-full">
          <Text className="text-white text-[10px] font-bold">MOQ: 250</Text>
        </View>
      </View>

      {/* CONTENT */}
      <View className="p-5">
        {/* CATEGORY */}
        <Text className="text-[10px] font-bold tracking-[1px] text-slate-400 uppercase">
          Industrial Series
        </Text>

        {/* TITLE */}
        <Text
          numberOfLines={2}
          className="
            text-[16px]
            font-semibold
            text-gray-900
            mt-2
            leading-6
          "
        >
          {item.name}
        </Text>

        {/* DESC */}
        {/* <Text
          numberOfLines={2}
          className="
            text-slate-500
            text-[13px]
            leading-5
            mt-2
          "
        >
          Premium export quality product suitable for wholesale and B2B
          procurement.
        </Text> */}

        {/* PRICE ROW */}
        <View className="flex-row items-end justify-between mt-5">
          <View>
            <Text className="text-[11px] text-slate-400 font-medium">
              Starting From
            </Text>

            <View className="flex-row items-end">
              <Text className="text-[22px] font-bold text-gray-900">
                ₹{item.price}
              </Text>

              <Text className="text-slate-400 text-xs mb-1 ml-1">/ unit</Text>
            </View>
          </View>

          {/* RATING */}
          <View className="bg-amber-50 px-3 py-2 rounded-2xl">
            <View className="flex-row items-center">
              <Ionicons name="star" size={12} color="#f59e0b" />

              <Text className="text-amber-700 font-bold text-xs ml-1">4.8</Text>
            </View>
          </View>
        </View>

        {/* FEATURES */}
        {/* <View className="flex-row flex-wrap gap-2 mt-5">
          <View className="bg-slate-100 px-3 py-2 rounded-full">
            <Text className="text-[10px] font-semibold text-slate-600">
              Bulk Supply
            </Text>
          </View>

          <View className="bg-slate-100 px-3 py-2 rounded-full">
            <Text className="text-[10px] font-semibold text-slate-600">
              Fast Dispatch
            </Text>
          </View>

          <View className="bg-slate-100 px-3 py-2 rounded-full">
            <Text className="text-[10px] font-semibold text-slate-600">
              GST Ready
            </Text>
          </View>
        </View> */}

        {/* BUTTON */}
        <TouchableOpacity
          activeOpacity={0.9}
          className="
            bg-[#0C477C]
            h-[52px]
            rounded-2xl
            mt-6
            items-center
            justify-center
            flex-row
          "
        >
          <Text className="text-white font-bold text-[15px]">
            Request Quote
          </Text>

          <Ionicons
            name="arrow-forward"
            size={16}
            color="white"
            style={{ marginLeft: 8 }}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

export default ProductCard;
