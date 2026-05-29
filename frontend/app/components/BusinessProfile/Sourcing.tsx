import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";

const Sourcing = () => {
  return (
    <View className="flex-col">
      <View className="flex-row items-center justify-between mb-5">
        <View>
          <Text className="text-xl font-bold text-slate-900">Active Buy Requirements</Text>
          <Text className="text-xs text-slate-500 mt-0.5 font-medium">Acme Industries is currently sourcing the following raw materials.</Text>
        </View>
        <TouchableOpacity className="bg-brand px-4 py-2 rounded-lg flex-row items-center gap-1.5 shadow-sm">
          <FontAwesome6 name="bell" size={10} color="white" />
          <Text className="text-white font-bold text-[11px]">Set Alerts</Text>
        </TouchableOpacity>
      </View>

      <View className="flex-row flex-wrap gap-5">
        <View className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm w-full md:w-[31%] relative overflow-hidden">
          <View className="absolute top-0 left-0 w-1 h-full bg-accent" />
          <View className="flex-row justify-between items-start mb-3">
            <View className="bg-accent/10 border border-accent/20 px-2 py-0.5 rounded">
              <Text className="text-accent text-[9px] font-bold uppercase tracking-widest">Urgent</Text>
            </View>
            <Text className="text-[10px] text-slate-400 font-bold">Closes in 2 Days</Text>
          </View>
          <Text className="font-black text-slate-900 text-sm mb-1.5">Raw Steel Billets (SS304)</Text>
          <Text className="text-xs text-slate-600 mb-4 font-medium" numberOfLines={2}>Looking for high-grade SS304 steel billets for pipe manufacturing. Require material test certificates.</Text>
          <View className="bg-slate-50 border border-slate-100 rounded-lg p-3 mb-4">
            <View className="flex-row justify-between mb-1.5">
              <Text className="text-slate-500 font-medium text-[11px]">Required Qty:</Text>
              <Text className="font-bold text-slate-800 text-[11px]">500 Metric Tons</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-slate-500 font-medium text-[11px]">Target Price:</Text>
              <Text className="font-bold text-slate-800 text-[11px]">Submit Quote</Text>
            </View>
          </View>
          <TouchableOpacity className="w-full bg-slate-900 py-2 rounded-lg items-center flex-row justify-center gap-1.5 shadow-sm">
            <Text className="text-white font-bold text-xs">Submit Bid</Text>
            <FontAwesome6 name="arrow-right" size={10} color="white" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default Sourcing;
