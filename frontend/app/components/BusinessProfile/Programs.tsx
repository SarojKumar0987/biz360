import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";

const Programs = () => {
  return (
    <View className="flex-col">
      <View className="mb-5">
        <Text className="text-xl font-bold text-slate-900">Platform Programs & Networks</Text>
        <Text className="text-xs text-slate-500 mt-0.5 font-medium">Discover financing and trade networks Acme Industries is participating in.</Text>
      </View>

      <View className="flex-row flex-wrap gap-5">
        <View className="bg-white border border-brand/20 rounded-2xl p-6 shadow-sm w-full md:w-[48%] relative overflow-hidden">
          <View className="absolute top-0 right-0 w-32 h-32 bg-brand/5 rounded-bl-full" />
          <View className="flex-row items-center gap-2.5 mb-4">
            <View className="bg-brand px-2.5 py-1 rounded shadow-sm">
              <Text className="text-white text-[9px] font-bold uppercase tracking-widest">Anchor Role</Text>
            </View>
            <View className="flex-row items-center gap-1">
              <FontAwesome6 name="users" size={10} color="#0C477C" />
              <Text className="text-[11px] font-bold text-slate-500">Private Network</Text>
            </View>
          </View>
          <Text className="text-xl font-black text-slate-900 mb-2">Acme Tier-1 Vendor Financing</Text>
          <Text className="text-xs text-slate-600 font-medium leading-relaxed mb-6">
            Acme Industries runs a dedicated supply chain financing program for its approved vendors. Suppliers delivering raw materials to Acme can get their invoices discounted and paid within 48 hours via Biz360.
          </Text>
          <TouchableOpacity className="border-2 border-brand py-2 px-5 rounded-lg self-start">
            <Text className="text-brand font-bold text-xs">Apply as Vendor</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default Programs;
