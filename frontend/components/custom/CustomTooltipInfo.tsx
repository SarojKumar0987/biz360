import React from "react";
import {
  Modal,
  Pressable,
  Text,
  View,
  Dimensions,
  Platform,
} from "react-native";

interface CustomInfoTooltipProps {
  visible: boolean;
  onClose: () => void;
  anchor: { x: number; y: number };

  type?: "info" | "simple";

  // INFO
  items?: string[];
  title?: string;

  // SIMPLE
  text?: string;
}

const CustomInfoTooltip: React.FC<CustomInfoTooltipProps> = ({
  visible,
  onClose,
  anchor,
  type = "info",
  items = [],
  title,
  text,
}) => {
  const screenWidth = Dimensions.get("window").width;

  // 📍 Dynamic offset
  const tooltipOffsetY = type === "simple" ? 36 : 110;

  if (!visible) return null;

  return (
    <Modal transparent animationType="fade">
      <Pressable
        onPress={onClose}
        style={{ flex: 1 }}
      >
        <View
          style={{
            position: "absolute",
            top: Math.max(anchor.y - tooltipOffsetY, 8),
            left: Math.min(anchor.x - 120, screenWidth - 260),
            backgroundColor: "#111827",
            borderRadius: 8,
            padding: 10,
            maxWidth: 260,
            elevation: 10,

            // 🌐 smoother web rendering
            ...(Platform.OS === "web"
              ? {
                  boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
                }
              : {}),
          }}
        >
          {/* ===== INFO TOOLTIP ===== */}
          {type === "info" && (
            <>
              {title && (
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontWeight: "600",
                    fontSize: 13,
                    marginBottom: 6,
                  }}
                >
                  {title}
                </Text>
              )}

              {items.length > 0 ? (
                items.map((item, index) => (
                  <Text
                    key={index}
                    style={{
                      color: "#E5E7EB",
                      fontSize: 12,
                      marginBottom: 4,
                    }}
                  >
                    • {item}
                  </Text>
                ))
              ) : (
                <Text style={{ color: "#9CA3AF", fontSize: 12 }}>
                  No information available
                </Text>
              )}
            </>
          )}

          {/* ===== SIMPLE TOOLTIP ===== */}
          {type === "simple" && (
            <Text
              style={{
                color: "#E5E7EB",
                fontSize: 12,
                lineHeight: 16,
              }}
            >
              {text}
            </Text>
          )}
        </View>
      </Pressable>
    </Modal>
  );
};

export default CustomInfoTooltip;
