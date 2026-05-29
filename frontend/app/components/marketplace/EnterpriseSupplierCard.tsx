import React from "react";

import { Text, TouchableOpacity, View } from "react-native";

import { FontAwesome5, Ionicons } from "@expo/vector-icons";

const EnterpriseSupplierCard = ({ item }: any) => {
  return (
    <View
      className="
        w-[320px]
        bg-white
        rounded-xl
        border
        border-slate-200
        p-5
      "
      style={{
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 4,
        },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 4,
      }}
    >
      {/* BADGE */}
      <View
        className="
            bg-emerald-500
            px-3
            py-1
           rounded-se-xl
           rounded-es-xl
            
            absolute
            right-0
            top-0
           
          "
      >
        <Text
          className="
              text-white
              text-[10px]
              font-black
            "
        >
          A+ Rated
        </Text>
      </View>
      {/* TOP */}
      <View className="flex-row justify-between">
        {/* LEFT */}
        <View className="flex-row">
          {/* AVATAR */}
          <View
            className="
              w-14
              h-14
              rounded-full
              items-center
              justify-center
              mr-4
            "
            style={{
              backgroundColor: item.color,
            }}
          >
            <Text
              className="
                text-white
                font-black
                text-[18px]
              "
            >
              {item.short}
            </Text>
          </View>

          {/* INFO */}
          <View>
            <Text
              className="
                text-[18px]
                font-semibold
                text-slate-900
              "
            >
              {item.name}
            </Text>

            <View className="flex-row items-center mt-1">
              <Ionicons name="location-sharp" size={12} color="#64748b" />

              <Text
                className="
                  text-slate-500
                  text-[13px]
                  ml-1
                "
              >
                {item.location}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* DIVIDER */}
      <View className="h-[1px] bg-slate-100 my-3" />

      {/* DESC */}
      <Text
        className="
          text-slate-500
          text-[14px]
          leading-6
          min-h-[60px]
        "
      >
        {item.description}
      </Text>

      {/* STATS */}
      <View
        className="
          mt-2
          flex-row
          bg-slate-50
          rounded-2xl
          overflow-hidden
          border
          border-slate-100
        "
      >
        {/* ITEM */}
        <View className="flex-1 py-5 items-center">
          <Text
            className="
               text-[18px]
                font-semibold
              text-slate-900
            "
          >
            {item.orders}
          </Text>

          <Text
            className="
              text-[10px]
              font-bold
              text-slate-400
              uppercase
              tracking-widest
              mt-1
            "
          >
            Orders
          </Text>
        </View>

        {/* DIVIDER */}
        <View className="w-[1px] bg-slate-200" />

        {/* ITEM */}
        <View className="flex-1 py-5 items-center">
          <Text
            className="
               text-[18px]
                font-semibold
              text-slate-900
            "
          >
            {item.dispatch}
          </Text>

          <Text
            className="
              text-[10px]
              font-bold
              text-slate-400
              uppercase
              tracking-widest
              mt-1
            "
          >
            Dispatch
          </Text>
        </View>
      </View>

      {/* BUTTON */}
      <TouchableOpacity
        activeOpacity={0.9}
        className="
          mt-6
          bg-slate-950
          h-[54px]
          rounded-2xl
          items-center
          justify-center
          flex-row
        "
      >
        <FontAwesome5 name="briefcase" size={12} color="#fff" />

        <Text
          className="
            text-white
            font-black
            text-[13px]
            ml-3
          "
        >
          Explore Catalog
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default EnterpriseSupplierCard;
