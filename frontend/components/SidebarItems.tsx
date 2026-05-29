import { useSidebar } from "@/app/context/SidebarContext";
import { usePathname, useRouter } from "expo-router";
import { ChevronDown } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  LayoutAnimation,
  Platform,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface SidebarItemProps {
  id: string;
  label: string;
  icon?: React.ReactNode;
  path?: string;
  subItems?: { label: string; path: string }[];
  activeMenu: string | null;
  setActiveMenu: (id: string | null) => void;
  isMatch?: (pathname: string) => boolean;
}

export default function SidebarItem({
  id,
  label,
  icon,
  path,
  subItems,
  activeMenu,
  setActiveMenu,
  isMatch,
}: SidebarItemProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { toggleSidebar } = useSidebar();
  const isMobile = Dimensions.get("window").width < 768;

  const open = activeMenu === id;
  const [contentHeight, setContentHeight] = useState(0);

  const animatedHeight = useRef(new Animated.Value(0)).current;
  const animatedOpacity = useRef(new Animated.Value(0)).current;

  const isActive =
    isMatch?.(pathname) ||
    (path && pathname === path) ||
    subItems?.some((item) => pathname === item.path);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(animatedHeight, {
        toValue: open ? contentHeight : 0,
        duration: 260,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }),
      Animated.timing(animatedOpacity, {
        toValue: open ? 1 : 0,
        duration: 260,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }),
    ]).start();
  }, [open, contentHeight]);

  // Auto-open submenu if current route matches
  useEffect(() => {
    if (subItems?.some((item) => pathname === item.path)) {
      setActiveMenu(id);
    }
  }, [pathname]);

  const handlePress = () => {
    if (subItems && subItems.length > 0) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

      if (open) {
        setActiveMenu(null);
      } else {
        setActiveMenu(id);
      }
    } else if (path) {
      setActiveMenu(null);
      router.push(path as any);

      if (isMobile) {
        toggleSidebar();
      }
    }
  };

  return (
    <View className="px-1">
      {/* MAIN ITEM */}
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.8}
        className={`flex-row items-center justify-between px-2 py-3 rounded-md mb-1
          ${isActive || open ? "bg-blue-100" : "bg-transparent"}
        `}
      >
        <View className="flex-row items-center space-x-3 text-sm">
          {icon && <View>{icon}</View>}
          <Text
            className={`text-sm ${
              isActive || open ? "text-blue-700 font-semibold" : "text-gray-800"
            }`}
          >
            {label}
          </Text>
        </View>

        {/* Dropdown arrow */}
        {subItems && (
          <Animated.View
            style={{
              transform: [{ rotate: open ? "180deg" : "0deg" }],
            }}
          >
            <ChevronDown color="#1f2937" size={16} />
          </Animated.View>
        )}
      </TouchableOpacity>

      {/* SUBMENU */}
      <Animated.View
        style={{
          height: animatedHeight,
          opacity: animatedOpacity,
          overflow: "hidden",
        }}
      >
        {subItems && (
          <View
            className="ml-10 mt-1"
            onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}
          >
            {subItems.map((item, index) => {
              const subActive = pathname === item.path;
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    router.push(item.path as any);
                    if (isMobile) {
                      toggleSidebar();
                    }
                  }}
                  activeOpacity={0.8}
                  className="py-1.5 rounded-md px-2"
                >
                  <Text
                    className={`text-xs ${
                      subActive
                        ? "text-blue-700 font-semibold"
                        : "text-gray-700"
                    }`}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </Animated.View>
    </View>
  );
}
