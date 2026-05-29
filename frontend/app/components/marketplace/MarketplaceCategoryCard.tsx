import React from "react";

import { Text, TouchableOpacity, View } from "react-native";

const MarketplaceCategoryCard = ({ item }: any) => {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      className="
        w-[210px]
        h-[130px]
        bg-white
        rounded-2xl
        border
        border-slate-200
        items-center
        justify-center
        px-4
      "
      style={{
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      {/* ICON */}
      <View
        className="
          w-14
          h-14
          rounded-full
          bg-slate-100
          items-center
          justify-center
          mb-4
        "
      >
        {item.icon}
      </View>

      {/* TITLE */}
      <Text
        className="
          text-[16px]
          font-bold
          text-slate-800
          text-center
        "
      >
        {item.title}
      </Text>

      {/* DESC */}
      <Text
        className="
          text-[12px]
          text-slate-500
          text-center
          mt-2
        "
      >
        {item.description}
      </Text>
    </TouchableOpacity>
  );
};

export default MarketplaceCategoryCard;
