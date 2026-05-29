import MenuCard from "@/components/dashboard/MenuCard";
import { router } from "expo-router";
import { BriefcaseBusiness, User } from "lucide-react-native";
import React from "react";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";

const settingsMenus = [
  {
    id: 1,
    title: "User management",
    icon: User,
    route: "/dashboard/work-in-progress",
  },
  {
    id: 2,
    title: "Business Management",
    icon: BriefcaseBusiness,
    route: "/dashboard/business-management",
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
        <Text className="text-2xl font-semibold text-gray-900">Managments</Text>
        <Text className="text-sm text-gray-500 mt-1">
          Dashboard / Managments
        </Text>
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
    </ScrollView>
  );
};

export default SettingsDashboard;
