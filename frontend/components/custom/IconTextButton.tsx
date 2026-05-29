import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, Text, TouchableOpacity } from "react-native";

interface Props {
  title: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  disabled?: boolean;
  className?: string;
  bgColor?: string;
  textColor?: string;
  loading?: boolean;
}

const IconTextButton: React.FC<Props> = ({
  bgColor = "bg-indigo-600",
  textColor = "text-white",
  title,
  iconName,
  onPress,
  disabled = false,
  className = "",
  loading = false,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled || loading}
      onPress={onPress}
      className={`
        flex flex-row items-center justify-center
        ${bgColor}
        px-5 py-3 lg:px-7
        rounded-xl
        ${disabled || loading ? "opacity-50" : ""}
        ${className}
      `}
    >
      {loading ? (
        <ActivityIndicator size="small" color="white" />
      ) : (
        <>
          {iconName && (
            <Ionicons
              name={iconName}
              size={16}
              color="white"
              style={{ marginRight: 6 }}
            />
          )}
          <Text className={`${textColor} text-md font-medium`}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

export default IconTextButton;
