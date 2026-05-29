import React from "react";

import { Text, TouchableOpacity, View } from "react-native";

const SectorCard = ({ item }: any) => {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      className="
        w-[220px]
        h-[150px]
        bg-white
        rounded-[12px]
        border
        border-slate-200
        items-center
        justify-center
        px-5
      "
      style={{
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 4,
      }}
    >
      {/* ICON */}
      <View
        className="
          w-16
          h-16
          rounded-2xl
          bg-[#0C477C]
          items-center
          justify-center
          mb-2
        "
      >
        {item.icon}
      </View>

      {/* TITLE */}
      <Text
        className="
          text-[16px]
          font-semibold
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
          mt-1
          leading-5
        "
      >
        {item.description}
      </Text>
    </TouchableOpacity>
  );
};

export default SectorCard;
