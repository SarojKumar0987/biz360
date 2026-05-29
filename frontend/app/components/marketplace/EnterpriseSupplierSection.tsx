import React from "react";

import { Text, TouchableOpacity, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import EnterpriseSupplierSlider from "./EnterpriseSupplierSlider";

const EnterpriseSupplierSection = () => {
  return (
    <View className="py-14">
      {/* HEADER */}
      <View className="px-6 mb-8">
        {/* TAG */}
        <View
          className="
            self-start
            bg-emerald-100
            px-3
            py-1
            rounded-full
            mb-4
          "
        >
          <Text
            className="
              text-emerald-700
              text-[10px]
              font-black
              tracking-widest
              uppercase
            "
          >
            BizTrust Verified
          </Text>
        </View>
        {/* TITLE ROW */}
        <View className="flex-row justify-between items-start">
          <View>
            <Text
              className="
                text-[22px]
                font-bold
                text-gray-900
                leading-tight
              "
            >
              Enterprise Supplier Network
            </Text>

            <Text
              className="
                text-slate-500
                mt-1
                text-[13px]
              "
            >
              Source from A+ rated manufacturers across India.
            </Text>
          </View>

          {/* ARROWS */}
          <View className="flex-row gap-3">
            <TouchableOpacity
              className="
                w-11
                h-11
                rounded-full
                border
                border-slate-200
                items-center
                justify-center
                bg-white
              "
            >
              <Ionicons name="arrow-back" size={18} color="#0f172a" />
            </TouchableOpacity>

            <TouchableOpacity
              className="
                w-11
                h-11
                rounded-full
                border
                border-slate-200
                items-center
                justify-center
                bg-white
              "
            >
              <Ionicons name="arrow-forward" size={18} color="#0f172a" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* SLIDER */}
      <EnterpriseSupplierSlider />
    </View>
  );
};

export default EnterpriseSupplierSection;
