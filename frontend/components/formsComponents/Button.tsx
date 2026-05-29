import React from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  View,
} from "react-native";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "outline" | "text";
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  icon,
}) => {
  const isPrimary = variant === "primary";
  const isOutline = variant === "outline";
  const isText = variant === "text";

  const getButtonStyle = () => {
    if (isPrimary)
      return [
        styles.button,
        { backgroundColor: disabled ? "#93C5FD" : "#3B82F6" },
      ];
    if (isOutline)
      return [
        styles.button,
        {
          backgroundColor: "transparent",
          borderWidth: 1,
          borderColor: "#3B82F6",
        },
      ];
    if (isText)
      return [
        styles.button,
        { backgroundColor: "transparent", paddingHorizontal: 0 },
      ];
  };

  const getTextStyle = () => {
    if (isPrimary) return styles.primaryText;
    if (isOutline) return styles.outlineText;
    if (isText) return styles.textButtonText;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color={isOutline ? "#3B82F6" : "#fff"} />
      ) : (
        <View style={styles.content}>
          {icon && <View style={styles.icon}>{icon}</View>}
          <Text style={getTextStyle()}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default Button;

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    marginRight: 6,
  },
  primaryText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  outlineText: {
    color: "#3B82F6",
    fontSize: 16,
    fontWeight: "600",
  },
  textButtonText: {
    color: "#3B82F6",
    fontSize: 16,
    fontWeight: "600",
  },
});
