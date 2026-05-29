import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";

interface TabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Tabs = ({ activeTab, onTabChange }: TabsProps) => {
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "products", label: "Catalog", count: 10 },
    { id: "sourcing", label: "Sourcing", icon: "bullseye" },
    { id: "programs", label: "Programs", icon: "network-wired" },
    { id: "biztrust", label: "BizTrust Center", icon: "shield-check", rating: 4.8, color: "text-emerald-700" },
    { id: "industries", label: "Industries" },
    { id: "gallery", label: "Gallery", icon: "tags", iconColor: "text-accent" },
    { id: "contact", label: "Contact" },
  ];

  return (
    <View className="bg-white border-b border-slate-200 shadow-sm z-40">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="max-w-[1400px] mx-auto px-4">
        <View className="flex-row items-center gap-6 h-12">
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => onTabChange(tab.id)}
              className="h-full justify-center relative"
            >
              <View className="flex-row items-center gap-1.5">
                {tab.icon && (
                  <FontAwesome6 
                    name={tab.icon as any} 
                    size={10} 
                    color={tab.id === 'biztrust' ? Colors.emerald[500] : (tab.id === 'gallery' ? Colors.accent.DEFAULT : Colors.brand.DEFAULT)} 
                  />
                )}
                <Text 
                  className={`text-[11px] uppercase tracking-wider ${
                    activeTab === tab.id ? "text-brand font-bold" : "text-slate-500 font-semibold"
                  } ${tab.color || ''}`}
                >
                  {tab.label}
                </Text>
                {tab.count !== undefined && (
                  <View className="bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-full">
                    <Text className="text-slate-700 text-[9px] font-bold">{tab.count}</Text>
                  </View>
                )}
                {tab.rating && (
                  <Text className="text-amber-500 text-[9px] font-bold ml-0.5">
                    <FontAwesome6 name="star" size={8} color={Colors.amber[500]} /> {tab.rating}
                  </Text>
                )}
              </View>
              {activeTab === tab.id && (
                <View className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand rounded-t-sm" />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default Tabs;
