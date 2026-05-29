import BuyerSnapshot from "@/components/dashboard/BuyerSnapshot";
import LedgerSummaryWithAlerts from "@/components/dashboard/LedgerSummaryWithAlerts";
import OffersPromotions from "@/components/dashboard/OffersPromotions";
import QuickAccessScreen from "@/components/dashboard/QuickAccessScreen";
import RecommendedCategoriesScreen from "@/components/dashboard/RecommendedCategoriesScreen";
import SalesPurchaseSummary from "@/components/dashboard/SalesPurchaseSummary";
import { SamplePieChart } from "@/components/dashboard/SamplePieChart";
import { StatCard } from "@/components/dashboard/StatCard";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import ExploreSellerBuyerUtility from "./ExploreSellerBuyerUtility";
import RecentOrders from "./RecentOrders";
import TabHeader from "./TabHeader";
import BharatConnectCard from "@/components/dashboard/BharatConnectCard";
import BusinessSnapshot from "./BusinessSnapshot";

export default function DashboardHome() {
  useEffect(() => {
    const checkToken = async () => {
      const token = await AsyncStorage.getItem("authToken");
      console.log("Current token:", token);
    };
    checkToken();
  }, []);

  const trafficData = [
    { value: 40, color: "#6C63FF" },
    { value: 20, color: "#22C55E" },
    { value: 15, color: "#F97316" },
  ];

  return (
    <View>
      <TabHeader />
      <ScrollView className="flex-1 bg-[#F7F8FA] p-4">
        {/* Header */}
        <Text className="text-2xl font-bold mb-4 text-gray-800">
          Dashboard Overview
        </Text>

        {/* <View className="bg-white rounded-2xl p-6 mt-2 shadow-md border border-gray-100">
          <QuickAccessScreen />
        </View> */}
        <View>
          <QuickAccessScreen />
        </View>

        {/* Stats Grid */}
        <View className="pt-4">
          <BusinessSnapshot />
        </View>

        <View className="pt-4">
          <SalesPurchaseSummary />
        </View>
        <View className="pt-2">
          <BharatConnectCard />
        </View>

        <View className="pt-4">
          <LedgerSummaryWithAlerts />
        </View>

        {/* <View
          className="bg-white rounded-2xl p-6 mt-2 shadow-md border border-gray-100 mb-10"
          style={{ marginTop: 16, marginBottom: 16 }}
        >
          <RecommendedCategoriesScreen />
        </View> */}

        {/* <View
          className="bg-white rounded-2xl p-6 mt-2 shadow-md border border-gray-100 mb-10"
          style={{ marginTop: 16, marginBottom: 16 }}
        >
          <OffersPromotions />
        </View> */}

        {/* <View
          className="bg-white rounded-2xl p-6 mt-2 shadow-md border border-gray-100 mb-10"
          style={{ marginTop: 16, marginBottom: 16 }}
        >
          <BuyerSnapshot />
        </View> */}

        {/* <View>
          <ExploreSellerBuyerUtility />
        </View> */}

        {/* <View>
          <RecentOrders />
        </View> */}

        {/* Pie Chart Section */}
        {/* <View className="bg-white rounded-2xl p-6 mt-2 shadow-md border border-gray-100 mb-10">
          <Text className="text-lg font-semibold mb-4 text-center text-gray-800">
            Traffic Source
          </Text>

          <SamplePieChart data={trafficData} />

          <View className="flex-row justify-center gap-6 mt-6">
            <View className="items-center">
              <View className="w-3 h-3 rounded-full bg-[#6C63FF] mb-1" />
              <Text className="text-xs text-gray-600">Desktop</Text>
            </View>

            <View className="items-center">
              <View className="w-3 h-3 rounded-full bg-[#22C55E] mb-1" />
              <Text className="text-xs text-gray-600">Tablet</Text>
            </View>

            <View className="items-center">
              <View className="w-3 h-3 rounded-full bg-[#F97316] mb-1" />
              <Text className="text-xs text-gray-600">Phone</Text>
            </View>
          </View>
        </View> */}
      </ScrollView>
    </View>
  );
}
