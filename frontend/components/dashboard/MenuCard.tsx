import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { LucideIcon } from "lucide-react-native";
import { Href } from "expo-router";

type MenuCardProps = {
  title: string;
  icon: LucideIcon;
  onPress?: () => void;
};

const MenuCard: React.FC<MenuCardProps> = ({
  title,
  icon: Icon,
  onPress,
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      className="w-full"
      style={({ pressed }) => [
        {
          transform: pressed || hovered ? [{ scale: 0.97 }] : [{ scale: 1 }],
        },
      ]}
    >
      <View
        className={`bg-white rounded-xl p-4 items-center shadow-sm
          ${hovered ? "shadow-md" : ""}
        `}
      >
        {/* ICON */}
        <View
          className={`h-14 w-14 rounded-full items-center justify-center mb-3
            ${hovered ? "bg-purple-700" : "bg-purple-600"}
          `}
        >
          <Icon size={26} color="white" />
        </View>

        {/* TITLE */}
        <Text className="text-sm font-medium text-gray-800 text-center">
          {title}
        </Text>
      </View>
    </Pressable>
  );
};

export default MenuCard;
