import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";

const Industries = () => {
  const industries = [
    { name: "Automotive", icon: "car" },
    { name: "Construction", icon: "building" },
    { name: "Oil & Gas", icon: "oil-well" },
    { name: "Power Plants", icon: "plug-circle-bolt" },
    { name: "Industrial Auto.", icon: "robot" },
  ];

  return (
    <View className="flex-col">
      <Text className="text-xl font-bold text-slate-900 mb-5">Industries We Serve</Text>
      <View className="flex-row flex-wrap gap-4">
        {industries.map((ind) => (
          <TouchableOpacity 
            key={ind.name}
            className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm w-[47%] md:w-[18%] items-center gap-2"
          >
            <View className="w-10 h-10 rounded-full bg-brand/10 items-center justify-center">
              <FontAwesome6 name={ind.icon as any} size={18} color="#0C477C" />
            </View>
            <Text className="font-bold text-xs text-slate-700 text-center">{ind.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <View className="mt-8 bg-slate-50 border border-slate-200 rounded-xl p-5">
        <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Key Clients</Text>
        <View className="flex-row flex-wrap gap-2.5">
          {["Larsen & Toubro", "Reliance Industries", "Adani Power"].map(client => (
            <View key={client} className="bg-white border border-slate-200 px-3 py-1.5 rounded-md shadow-sm">
              <Text className="text-slate-700 font-bold text-[10px]">{client}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default Industries;
