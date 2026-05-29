import { AntDesign } from "@expo/vector-icons";
import React from "react";
import { Dimensions, Text, TouchableOpacity, View } from "react-native";

interface CreateAccountContainerProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onBack?: () => void;
}

const HEADER_HEIGHT = 130;
const { height } = Dimensions.get("window");

const CreateAccountContainer: React.FC<CreateAccountContainerProps> = ({
  title,
  subtitle,
  children,
  onBack,
}) => {
  return (
    <View
      style={{
        height: height - HEADER_HEIGHT,
        backgroundColor: "white",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 20,
        paddingVertical: 30,
      }}
    >
      {/* Header + Back Button */}
      <View style={{ alignItems: "center", marginBottom: 40 }}>
        {onBack && (
          <TouchableOpacity
            onPress={onBack}
            style={{
              position: "absolute",
              left: -10,
              top: -4,
              padding: 8,
            }}
          >
            <AntDesign name="arrowleft" size={22} color="#111827" />
          </TouchableOpacity>
        )}
        <Text
          style={{
            fontSize: 28,
            fontWeight: "700",
            color: "#111827",
            marginBottom: 6,
            textAlign: "center",
          }}
        >
          {title}
        </Text>
        {subtitle && (
          <Text
            style={{
              fontSize: 15,
              color: "#6b7280",
              textAlign: "center",
              lineHeight: 20,
            }}
          >
            {subtitle}
          </Text>
        )}
      </View>

      {/* Body Content */}
      <View style={{ width: "100%", alignItems: "center" }}>{children}</View>
    </View>
  );
};

export default CreateAccountContainer;
