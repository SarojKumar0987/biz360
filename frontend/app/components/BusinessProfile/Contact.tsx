import { FontAwesome6 } from "@expo/vector-icons";
import React from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

const Contact = () => {
  return (
    <View className="flex-col lg:flex-row gap-5">
      {/* Inquiry Form */}
      <View className="lg:w-[60%] bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm relative overflow-hidden">
        <View className="absolute top-0 right-0 left-0 h-1 bg-brand" />
        <Text className="text-xl font-black text-slate-900 mb-1.5">
          Send Direct Inquiry
        </Text>
        <Text className="text-[11px] text-slate-500 mb-6 font-medium border-b border-slate-100 pb-3">
          Your inquiry will be sent securely to sales@acmeindustries.com.
        </Text>

        <View className="gap-4">
          <View className="flex-row gap-4">
            <View className="flex-1">
              <Text className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                Your Name
              </Text>
              <TextInput
                placeholder="John Doe"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs font-semibold"
              />
            </View>
            <View className="flex-1">
              <Text className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                Company Name
              </Text>
              <TextInput
                placeholder="Doe Enterprises"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs font-semibold"
              />
            </View>
          </View>
          <View>
            <Text className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
              Email Address
            </Text>
            <TextInput
              placeholder="john@example.com"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs font-semibold"
            />
          </View>
          <View>
            <Text className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
              Message / Requirement
            </Text>
            <TextInput
              placeholder="I am looking for a quotation regarding Industrial Pumps..."
              multiline
              numberOfLines={4}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-xs font-semibold h-24"
              textAlignVertical="top"
            />
          </View>
          <TouchableOpacity className="bg-brand py-3 px-6 rounded-xl self-start flex-row items-center gap-2 shadow-lg">
            <FontAwesome6 name="paper-plane" size={12} color="white" />
            <Text className="text-white font-black text-[11px]">
              Submit Formal Inquiry
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Info & Map */}
      <View className="lg:w-[38%] flex-col gap-5">
        <View className="bg-slate-900 rounded-[2rem] p-6 shadow-xl relative overflow-hidden">
          <FontAwesome6
            name="address-card"
            size={70}
            color="rgba(255,255,255,0.05)"
            className="absolute -right-6 -bottom-6"
          />
          <Text className="text-lg font-black text-white mb-5">
            Contact Information
          </Text>
          <View className="gap-4">
            <View className="flex-row items-start gap-3">
              <View className="w-8 h-8 rounded-lg bg-white/10 items-center justify-center">
                <FontAwesome6 name="user" size={12} color="#cbd5e1" />
              </View>
              <View>
                <Text className="font-bold text-white text-xs">
                  Rajesh Patel
                </Text>
                <Text className="text-[9px] text-slate-400 mt-0.5">
                  Sales Director
                </Text>
              </View>
            </View>
            <View className="flex-row items-center gap-3 border-t border-white/10 pt-3">
              <View className="w-8 h-8 rounded-lg bg-white/10 items-center justify-center">
                <FontAwesome6 name="envelope" size={12} color="#93c5fd" />
              </View>
              <Text className="font-medium text-white text-xs">
                sales@acmeindustries.com
              </Text>
            </View>
            <View className="flex-row items-center gap-3 border-t border-white/10 pt-3">
              <View className="w-8 h-8 rounded-lg bg-white/10 items-center justify-center">
                <FontAwesome6 name="whatsapp" size={14} color="#25D366" />
              </View>
              <Text className="font-medium text-white text-xs">
                +91 98765 43210
              </Text>
            </View>
          </View>

          <View className="flex-row gap-2.5 mt-6 pt-5 border-t border-white/10">
            {["linkedin", "facebook", "instagram"].map((s) => (
              <TouchableOpacity
                key={s}
                className="w-8 h-8 rounded-lg bg-white/10 items-center justify-center"
              >
                <FontAwesome6 name={s as any} size={12} color="white" />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View className="bg-white rounded-[2rem] p-2.5 shadow-sm border border-slate-100 overflow-hidden">
          <View className="h-40 bg-slate-100 rounded-xl items-center justify-center mb-2.5 relative">
            <Text className="text-slate-400 font-bold text-xs">[Map View]</Text>
            <View className="absolute bottom-3 left-3 bg-white/95 px-3 py-2 rounded-lg shadow-md flex-row items-center gap-1.5">
              <FontAwesome6 name="location-dot" size={12} color="#CC3333" />
              <Text className="text-[9px] font-black text-slate-800">
                Plot 45, GIDC Naroda, Ahmedabad
              </Text>
            </View>
          </View>
          <View className="bg-blue-50 border border-blue-100 rounded-xl p-3 items-center">
            <View className="flex-row items-center gap-1.5 mb-0.5">
              <FontAwesome6 name="headset" size={12} color="#3b82f6" />
              <Text className="text-[10px] font-bold text-blue-900">
                24x7 Global Support Center
              </Text>
            </View>
            <Text className="text-[8px] text-blue-700 font-medium">
              Registered buyers access priority support via dashboard.
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default Contact;
