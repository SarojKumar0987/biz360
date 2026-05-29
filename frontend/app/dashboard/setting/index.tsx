import MenuCard from "@/components/dashboard/MenuCard";
import { router } from "expo-router";
import { ClipboardPenLine, ShieldCheck } from "lucide-react-native";
import React from "react";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";

const settingsMenus = [
  {
    id: 1,
    title: "Invoice Preference",
    icon: ClipboardPenLine,
    route: "/dashboard/invoice-preference",
  },
  {
    id: 2,
    title: "Business Consent",
    icon: ShieldCheck,
    route: "/dashboard/business-consent",
  },
];

const SettingsDashboard = () => {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const getColumns = () => {
    if (width < 480) return 2;
    if (width < 768) return 3;
    if (width < 1024) return 4;
    return 5;
  };

  const columns = getColumns();

  return (
    <ScrollView className="flex-1 px-5 py-4">
      {/* ===== HEADER ===== */}
      <View className="mb-6">
        <Text className="text-2xl font-semibold text-gray-900">Settings</Text>
        <Text className="text-sm text-gray-500 mt-1">Dashboard / Settings</Text>
      </View>

      {/* ===== SETTINGS MENU GRID ===== */}
      <View className="flex-row flex-wrap -mx-2">
        {settingsMenus.map((item) => (
          <View
            key={item.id}
            style={{ flexBasis: `${100 / columns}%` }}
            className="px-2 mb-4"
          >
            <MenuCard
              title={item.title}
              icon={item.icon}
              onPress={() => {
                router.push(item.route as any);
              }}
            />
          </View>
        ))}
      </View>

      {/* ===== INFO SECTION ===== */}
      {/* <View
        className={`bg-gray-200 rounded-xl mt-8 p-6 ${
          isMobile
            ? "flex-col items-start"
            : "flex-row items-center justify-between"
        }`}
      >
        <View className={`${isMobile ? "mb-4" : "flex-1 pr-4"}`}>
          <Text className="text-xl font-semibold text-gray-900 mb-2">
            Manage Your Business Settings
          </Text>
          <Text className="text-sm text-gray-600">
            Configure invoice preferences and manage Bharat Connect business
            consent securely from one place.
          </Text>
        </View>

        <TouchableOpacity
          className={`bg-purple-600 px-5 py-3 rounded-lg ${
            isMobile ? "w-full items-center" : ""
          }`}
        >
          <Text className="text-white font-medium">
            Learn More
          </Text>
        </TouchableOpacity>
      </View> */}
    </ScrollView>
  );
};

export default SettingsDashboard;
