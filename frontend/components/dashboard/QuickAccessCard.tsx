import React from "react";
import { Dimensions, Text, View } from "react-native";

const { width } = Dimensions.get("window");

// Mobile responsive sizing
const CARD_WIDTH = width < 600 ? 220 : 160;
const CARD_HEIGHT = 180;
const ICON_SIZE = width < 600 ? 100 : 90;
const TEXT_HEIGHT = 40;

type QuickAccessProps = {
  label: string;
  icon: React.ReactNode;
  bg: string;
};

export const QuickAccessCard: React.FC<QuickAccessProps> = ({
  label,
  icon,
  bg,
}) => {
  return (
    <View
      style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
      className="bg-white rounded-2xl items-center shadow border border-gray-100"
    >
      {/* Icon Circle */}
      <View
        style={{ width: ICON_SIZE, height: ICON_SIZE, marginTop: 16 }}
        className={`${bg} rounded-full items-center justify-center`}
      >
        {icon}
      </View>

      {/* Label */}
      <View
        style={{
          height: TEXT_HEIGHT,
          marginTop: 12,
          justifyContent: "center",
        }}
      >
        <Text
          className="text-gray-900 font-semibold text-sm text-center"
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {label}
        </Text>
      </View>
    </View>
  );
};
