import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";

const Footer = () => {
  return (
    <View className="bg-slate-950 pt-10 pb-6 border-t border-slate-800 mt-6 px-4 lg:px-8">
      <View className="flex-col md:flex-row items-center justify-between gap-4 mb-6">
        <TouchableOpacity className="flex-row items-center gap-2">
          <FontAwesome6 name="shapes" size={20} color="#CC3333" />
          <Text className="text-xl font-black text-white tracking-tight">Biz360</Text>
        </TouchableOpacity>
        <View className="flex-row items-center gap-2.5 bg-slate-900 px-3 py-2 rounded-lg border border-slate-800">
          <FontAwesome6 name="shield-check" size={18} color="#10b981" />
          <View>
            <Text className="text-white text-[9px] font-bold">100% Verified Profile</Text>
            <Text className="text-[8px] text-slate-400">Acme Industrial Technologies Pvt. Ltd.</Text>
          </View>
        </View>
      </View>
      
      <View className="border-t border-slate-800 pt-5 flex-col md:flex-row justify-between items-center gap-3">
        <Text className="text-[10px] font-medium text-slate-500">© 2026 Biz360 Platform. All rights reserved.</Text>
        <View className="flex-row items-center gap-1.5">
          <Text className="text-[8px] text-slate-500 mr-1">Secured & Powered by</Text>
          <View className="flex-row items-center gap-1 bg-slate-900 border border-slate-800 px-2 py-1 rounded shadow-inner">
            <View className="w-3 h-3 bg-bharat-orange rounded-full items-center justify-center">
              <FontAwesome6 name="bolt" size={6} color="white" />
            </View>
            <Text className="font-black text-white text-[9px] tracking-tight">BHARAT<Text className="font-medium text-bharat-green">CONNECT</Text></Text>
            <View className="h-3 w-px bg-slate-700 ml-1.5" />
            <Text className="text-[6px] text-slate-400 uppercase tracking-widest ml-1.5">For Business</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default Footer;
