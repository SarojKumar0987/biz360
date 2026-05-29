import { StatCard } from "@/components/dashboard/StatCard";
import React from "react";
import { useWindowDimensions, View } from "react-native";

const BusinessSnapshot = () => {
  const { width } = useWindowDimensions();

  const isMobile = width < 768;
   return (
    <View
      className={`flex-row justify-between ${
        isMobile ? "flex-wrap" : ""
      }`}
    >
      <View className={isMobile ? "w-[48%] mb-4" : "w-[23%]"}>
        <StatCard label="Budget" value="₹24k" change="12%" changeType="up" />
      </View>

      <View className={isMobile ? "w-[48%] mb-4" : "w-[23%]"}>
        <StatCard
          label="Total Customers"
          value="1.6k"
          change="16%"
          changeType="down"
        />
      </View>

      <View className={isMobile ? "w-[48%] mb-4" : "w-[23%]"}>
        <StatCard
          label="Task Progress"
          value="75.5%"
          change="10%"
          changeType="up"
        />
      </View>

      <View className={isMobile ? "w-[48%] mb-4" : "w-[23%]"}>
        <StatCard
          label="Total Profit"
          value="₹15k"
          change="8%"
          changeType="up"
        />
      </View>
    </View>
  );
};

export default BusinessSnapshot;