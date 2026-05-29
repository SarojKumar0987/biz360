import MenuCard from "@/components/dashboard/MenuCard";
import InternalAddSectionCard from "@/components/InternalAddSection";
import { router } from "expo-router";
import {
  BarChart2,
  BookOpen,
  ClipboardList,
  ClipboardPenLine,
  FileBarChart,
  FileText,
  Landmark,
  PieChart,
  Receipt,
} from "lucide-react-native";
import React from "react";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";

const invoiceMenus = [
  {
    id: 1,
    title: "Sales Invoices",
    icon: ClipboardPenLine,
    route: "/dashboard/sales-invoices",
  },
  {
    id: 2,
    title: "Purchase Invoices",
    icon: ClipboardList,
    route: "/dashboard/purchase-invoice",
  },
  {
    id: 3,
    title: "Invoice Status",
    icon: BarChart2,
    route: "/dashboard/work-in-progress",
  },
  {
    id: 4,
    title: "Credit / Debit Notes",
    icon: Receipt,
    route: "/dashboard/work-in-progress",
  },
  {
    id: 5,
    title: "E-Invoice & E-Way Bill",
    icon: FileText,
    route: "/dashboard/work-in-progress",
  },
  {
    id: 6,
    title: "Payments & Receipts",
    icon: Receipt,
    route: "/dashboard/receipts-payments",
  },
  {
    id: 7,
    title: "Ledgers",
    icon: BookOpen,
    route: "/dashboard/work-in-progress",
  },
  {
    id: 8,
    title: "Bank & Cash",
    icon: Landmark,
    route: "/dashboard/work-in-progress",
  },
  {
    id: 9,
    title: "GST Summary",
    icon: PieChart,
    route: "/dashboard/work-in-progress",
  },
  {
    id: 10,
    title: "Reports",
    icon: FileBarChart,
    route: "/dashboard/work-in-progress",
  },
];

const InvoiceAndAccounts = () => {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const getColumns = () => {
    if (width < 480) return 2; // Mobile
    if (width < 768) return 3; // Small tablet
    if (width < 1024) return 4; // Tablet
    return 5; // Large screens
  };
  const columns = getColumns();
  return (
    <ScrollView className="flex-1 px-5 py-4">
      {/* ===== HEADER ===== */}
      <View className="mb-6">
        <Text className="text-2xl font-semibold text-gray-900">
          Invoices & Accounts
        </Text>
        <Text className="text-sm text-gray-500 mt-1">
          Dashboard / Invoices & Accounts
        </Text>
      </View>

      {/* ===== MENU GRID ===== */}
      <View className="flex-row flex-wrap -mx-2">
        {invoiceMenus.map((item) => {
          const Icon = item.icon;
          return (
            <View
              key={item.id}
              style={{ flexBasis: `${100 / columns}%` }}
              className="px-2 mb-4"
            >
              <MenuCard
                title={item.title}
                icon={item.icon}
                onPress={() => router.push(item.route as any)}
              />
            </View>
          );
        })}
      </View>

      {/* ===== CREDIT CTA SECTION ===== */}
      <InternalAddSectionCard
        title="Turn Invoices into Instant Credit"
        description="Know your in-principal limit and convert invoices into working capital with flexible financing options."
        buttonText="Calculate Now"
        onPress={() => {
          // add navigation or logic here
          console.log("Calculate clicked");
        }}
      />
    </ScrollView>
  );
};

export default InvoiceAndAccounts;
