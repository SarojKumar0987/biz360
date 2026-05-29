import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

interface CustomButtonProps {
  title: string;
  onPress?: () => void;
  iconName?: keyof typeof Ionicons.glyphMap;
  gradient?: boolean;
  disabled?: boolean;
  loading?: boolean;
  outlined?: boolean;
  color?: string; // for outlined or single color mode
  textColor?: string;
  className?: string;
}

const CustomButton: React.FC<CustomButtonProps> = ({
  title,
  onPress,
  iconName,
  gradient = true,
  disabled = false,
  loading = false,
  outlined = false,
  color = "#3f5ed4",
  textColor = "#fff",
  className = "",
}) => {
  const ButtonContent = () => (
    <View className="flex-row items-center justify-center">
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {iconName && (
            <Ionicons
              name={iconName}
              size={18}
              color={textColor}
              style={{ marginRight: 6 }}
            />
          )}
          <Text
            className="text-base font-semibold"
            style={{ color: textColor }}
          >
            {title}
          </Text>
        </>
      )}
    </View>
  );

  if (outlined) {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        disabled={disabled || loading}
        className={`border rounded-full px-6 py-3 ${className}`}
        style={{
          borderColor: color,
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <ButtonContent />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      className={`rounded-full overflow-hidden ${className}`}
      style={{ opacity: disabled ? 0.6 : 1 }}
    >
      {gradient ? (
        <LinearGradient
          colors={[color, "#e0464f"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="px-6 py-3 rounded-full"
        >
          <ButtonContent />
        </LinearGradient>
      ) : (
        <View
          className="px-6 py-3 rounded-full"
          style={{ backgroundColor: color }}
        >
          <ButtonContent />
        </View>
      )}
    </TouchableOpacity>
  );
};

export default CustomButton;
