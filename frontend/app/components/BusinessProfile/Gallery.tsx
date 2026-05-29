import { FontAwesome6 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

const Gallery = () => {
  return (
    <View className="flex-col">
      <View className="mb-10 border-b border-slate-200 pb-8">
        <View className="flex-row items-center gap-2 mb-5">
          <FontAwesome6 name="tags" size={18} color="#CC3333" />
          <Text className="text-xl font-bold text-slate-900">
            Active Promotional Offers
          </Text>
        </View>
        <View className="flex-col md:flex-row gap-5">
          <TouchableOpacity className="flex-1 rounded-2xl overflow-hidden shadow-sm">
            <LinearGradient
              colors={["#CC3333", "#ef4444"]}
              className="p-6 relative"
            >
              <FontAwesome6
                name="percent"
                size={70}
                color="rgba(255,255,255,0.1)"
                className="absolute -right-4 -bottom-4"
              />
              <View className="bg-white self-start px-2.5 py-1 rounded shadow-sm mb-3">
                <Text className="text-accent text-[8px] font-black uppercase tracking-widest">
                  End of Financial Year
                </Text>
              </View>
              <Text className="text-2xl font-black text-white mb-2">
                15% Off Industrial Pumps
              </Text>
              <Text className="text-xs text-white/90 font-medium mb-5">
                Valid on bulk orders above 50 units. Excludes custom
                fabrication.
              </Text>
              <TouchableOpacity className="bg-slate-900 px-5 py-2.5 rounded-lg self-start">
                <Text className="text-white font-bold text-[11px]">
                  Claim Offer
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity className="flex-1 rounded-2xl overflow-hidden shadow-sm">
            <LinearGradient
              colors={["#0C477C", "#155c9e"]}
              className="p-6 relative"
            >
              <FontAwesome6
                name="truck-fast"
                size={70}
                color="rgba(255,255,255,0.1)"
                className="absolute -right-4 -bottom-4"
              />
              <View className="bg-amber-400 self-start px-2.5 py-1 rounded shadow-sm mb-3">
                <Text className="text-slate-900 text-[8px] font-black uppercase tracking-widest">
                  Logistics Promo
                </Text>
              </View>
              <Text className="text-2xl font-black text-white mb-2">
                Free Pan-India Shipping
              </Text>
              <Text className="text-xs text-white/90 font-medium mb-5">
                Applicable on all Steel Pipe orders exceeding 10 Metric Tons.
              </Text>
              <TouchableOpacity className="bg-white px-5 py-2.5 rounded-lg self-start">
                <Text className="text-brand font-bold text-[11px]">
                  View Details
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      <Text className="text-xl font-bold text-slate-900 mb-5">
        Infrastructure Gallery
      </Text>
      <View className="flex-row flex-wrap gap-5 justify-start">
        {[
          "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80",
          "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=600&q=80",
          "https://images.unsplash.com/photo-1611082531636-6e3e57f12e12?auto=format&fit=crop&w=600&q=80",
        ].map((img, i) => (
          <TouchableOpacity
            key={i}
            className="w-[32%] h-60 rounded-2xl overflow-hidden border border-slate-200 shadow-sm"
          >
            <Image
              source={{ uri: img }}
              className="w-full h-full"
              resizeMode="cover"
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

export default Gallery;
