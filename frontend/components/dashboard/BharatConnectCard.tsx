import React from "react";
import { View, Text, TouchableOpacity, Dimensions } from "react-native";

export default function BharatConnectCard() {
  const { width } = Dimensions.get("window");
  const isMobile = width < 768;

  return (
    <View
      style={{
        width: "100%",
        backgroundColor: "#F3F2F9",
        borderRadius: 16,
        paddingVertical: isMobile ? 16 : 20,
        paddingHorizontal: isMobile ? 16 : 24,
        marginVertical: 12,
        flexDirection: isMobile ? "column" : "row",
        alignItems: isMobile ? "flex-start" : "center",
        justifyContent: "space-between",
      }}
    >
      {/* Left Content */}
      <View style={{ flex: 1, paddingRight: isMobile ? 0 : 16 }}>
        <Text
          style={{
            fontSize: 24,
            fontWeight: "700",
            color: "#111827",
            marginBottom: 6,
          }}
        >
          Expand Your Business Network with Bharat Connect
        </Text>

        <Text
          style={{
            fontSize: 16,
            color: "#6B7280",
          }}
        >
          Trade with verified buyers & sellers
        </Text>
      </View>

      {/* CTA Button */}
      <View
        style={{
          width: isMobile ? "100%" : "auto",
          alignItems: isMobile ? "center" : "flex-end",
          marginTop: isMobile ? 16 : 0,
        }}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          style={{
            backgroundColor: "#5B5EF7",
            paddingVertical: 12,
            paddingHorizontal: 20,
            borderRadius: 10,
          }}
        >
          <Text
            style={{
              color: "#FFFFFF",
              fontSize: 14,
              fontWeight: "600",
            }}
          >
            Enable Bharat Connect
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
