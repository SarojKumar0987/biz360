// components/Layout.tsx
import React from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useSidebar } from "../app/context/SidebarContext";
import Header from "../components/dashboard/Header";
import Sidebar from "../components/dashboard/Sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { contentOffset } = useSidebar();

  return (
    <View style={{ flex: 1 }}>
      <Sidebar />
      <Animated.View
        style={[
          styles.mainContent,
          {
            transform: [{ translateX: contentOffset }],
          },
        ]}
      >
        <Header />
        {children}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContent: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
});
