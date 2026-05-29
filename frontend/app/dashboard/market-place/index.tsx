import MenuCard from "@/components/dashboard/MenuCard";
import { router } from "expo-router";
import {
  FileText,
  Gavel,
  Package,
  Receipt,
  Search,
  ShoppingCart,
  Truck,
} from "lucide-react-native";
import React from "react";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";

const marketplaceMenus = [
  {
    id: 1,
    title: "Explore Marketplace",
    icon: Search,
    route: "/dashboard/explore-marketplace",
  },
  {
    id: 2,
    title: "Product Catalog",
    icon: Package,
    route: "/dashboard/product-catalog",
  },
  {
    id: 3,
    title: "RFQ",
    icon: FileText,
    route: "/dashboard/rfq",
  },
  {
    id: 4,
    title: "Quotation",
    icon: FileText,
    route: "/dashboard/quotation",
  },

  {
    id: 5,
    title: "Bids",
    icon: Gavel,
    route: "/dashboard/bids",
  },
  {
    id: 6,
    title: "Purchase Orders",
    icon: ShoppingCart,
    route: "/dashboard/purchase-order",
  },
  {
    id: 7,
    title: "Pre Orders",
    icon: ShoppingCart,
    route: "/dashboard/pre-orders",
  },
  {
    id: 8,
    title: "Order Fulfilment",
    icon: Truck,
    route: "/dashboard/order-fulfilment",
  },
  {
    id: 9,
    title: "Invoices",
    icon: Receipt,
    route: "/dashboard/invoices",
  },
];

const Marketplace = () => {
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
          Marketplace
        </Text>
        <Text className="text-sm text-gray-500 mt-1">
          Dashboard / Marketplace
        </Text>
      </View>

      {/* ===== MENU GRID ===== */}
      <View className="flex-row flex-wrap -mx-2">
        {marketplaceMenus.map((item) => (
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
        ))}
      </View>
    </ScrollView>
  );
};

export default Marketplace;
