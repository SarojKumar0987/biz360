import { useRouter } from "expo-router";
import {
  BarChart2,
  Bell,
  ClipboardList,
  CreditCard,
  FileText,
  Headphones,
  Settings,
  ShoppingBag,
} from "lucide-react-native";
import React, { useRef } from "react";
import { Dimensions, ScrollView, TouchableOpacity, View } from "react-native";
import { QuickAccessCard } from "./QuickAccessCard";

const { width } = Dimensions.get("window");

const CARD_WIDTH = width < 600 ? 220 : 160;

const quickAccess = [
  {
    id: 1,
    title: "Marketplace",
    icon: <ShoppingBag size={30} color="white" />,
    bg: "bg-purple-600",
    path: "/dashboard/market-place",
  },
  {
    id: 2,
    title: "Orders",
    icon: <ClipboardList size={30} color="white" />,
    bg: "bg-blue-500",
    path: "/dashboard/work-in-progress",
  },
  {
    id: 3,
    title: "Invoice & Accounts",
    icon: <FileText size={30} color="white" />,
    bg: "bg-pink-400",
    path: "/dashboard/invoice-accounts",
  },
  {
    id: 4,
    title: "Financing Options",
    icon: <CreditCard size={30} color="white" />,
    bg: "bg-red-500",
    path: "/dashboard/work-in-progress",
  },
  {
    id: 5,
    title: "Reports & Insight",
    icon: <BarChart2 size={30} color="white" />,
    bg: "bg-green-600",
    path: "/dashboard/work-in-progress",
  },
  {
    id: 6,
    title: "Notifications",
    icon: <Bell size={30} color="white" />,
    bg: "bg-green-600",
    path: "/dashboard/notifications",
  },
  {
    id: 7,
    title: "Support",
    icon: <Headphones size={30} color="white" />,
    bg: "bg-green-600",
    path: "/dashboard/work-in-progress",
  },
  {
    id: 8,
    title: "Settings",
    icon: <Settings size={30} color="white" />,
    bg: "bg-green-600",
    path: "/dashboard/setting",
  },
];

const QuickAccessScreen = () => {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const indexRef = useRef(0);

  //   useEffect(() => {
  //   const timer = setInterval(() => {
  //     if (!scrollRef.current) return;

  //     // Last card reached
  //     if (indexRef.current === quickAccess.length - 1) {
  //       // Jump back instantly (no animation)
  //       indexRef.current = 0;
  //       scrollRef.current.scrollTo({
  //         x: 0,
  //         animated: false,   // IMPORTANT
  //       });
  //     } else {
  //       // Normal scroll
  //       indexRef.current += 1;
  //       scrollRef.current.scrollTo({
  //         x: indexRef.current * CARD_WIDTH,
  //         animated: true,
  //       });
  //     }
  //   }, 2000);

  //   return () => clearInterval(timer);
  // }, []);

  return (
    <View>
      {/* <Text className="text-xl font-bold mb-5 text-gray-800">Quick Access</Text> */}
      {/* <Text className="text-2xl font-bold mb-4 text-gray-800">
        Quick Access
      </Text> */}

      <ScrollView
        // ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
      >
        <View className="flex-row">
          {quickAccess.map((item) => (
            <View className="p-2" key={item.id}>
              <TouchableOpacity
                onPress={() => router.replace(item.path as any)}
              >
                <QuickAccessCard
                  key={item.id}
                  label={item.title}
                  icon={item.icon}
                  bg={item.bg}
                />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default QuickAccessScreen;
