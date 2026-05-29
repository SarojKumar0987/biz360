import { Colors } from "@/constants/colors";
import { FontAwesome6 } from "@expo/vector-icons";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

interface StatsProps {
  onSwitchTab: (tab: string) => void;
}

const Stats = ({ onSwitchTab }: StatsProps) => {
  const statItems = [
    { label: "Established", value: "2012", sub: "(14 Yrs)" },
    { label: "Team Size", value: "50-100 Emp.", sub: "" },
    { label: "Response Time", value: "< 2 Hours", sub: "" },
    { label: "Location", value: "Ahmedabad, GJ", sub: "" },
    { label: "Payment Terms", value: "30% Adv, Bal vs Disp.", sub: "" },
    {
      label: "Credit Support",
      value: "Eligible (60 Days)",
      sub: "",
      highlight: true,
    },
  ];

  return (
    <View className="bg-white border-b border-slate-200 shadow-sm">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          columnGap: 78,
          // paddingHorizontal: 16,
          // paddingVertical: 10,
        }}
        className="max-w-full mx-auto px-4 py-2.5  "
      >
        {statItems.map((item, index) => (
          <View
            key={index}
            className={` items-center justify-center ${index !== 0 ? "border-l border-slate-100" : ""}`}
            style={
              item.highlight
                ? { borderBottomWidth: 2, borderBottomColor: "#10b981" }
                : {}
            }
          >
            <Text className="text-[9px] text-slate-400 font-semibold uppercase tracking-widest mb-0.5">
              {item.label}
            </Text>
            <Text
              className={`text-xs font-bold ${item.highlight ? "text-emerald-600" : "text-slate-800"}`}
            >
              {item.value}{" "}
              {item.sub && (
                <Text className="text-[9px] text-slate-400 font-semibold">
                  {item.sub}
                </Text>
              )}
            </Text>
          </View>
        ))}

        <TouchableOpacity
          onPress={() => onSwitchTab("sourcing")}
          className="px-4 items-center justify-center border-l border-slate-100 group"
        >
          <Text className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">
            Buyer Profile
          </Text>
          <View className="flex-row items-center">
            <FontAwesome6 name="bullseye" size={10} color={Colors.amber[500]} />
            <Text className="text-[10px] font-bold text-brand ml-0.5">
              Active RFQs
            </Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default Stats;
