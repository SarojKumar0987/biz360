import React from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";

interface FormSwitchProps {
  label?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  activeText?: string;
  inactiveText?: string;
  error?: string;
  disabled?: boolean;
}

const FormSwitch: React.FC<FormSwitchProps> = ({
  label,
  value,
  onValueChange,
  activeText = "On",
  inactiveText = "Off",
  error,
  disabled = false,
}) => {
  const switchAnim = React.useRef(new Animated.Value(value ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.timing(switchAnim, {
      toValue: value ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const translateX = switchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 22],
  });

  return (
    <View className="mb-5 w-full">
      {label && (
        <Text className="text-sm font-semibold text-gray-700 mb-2">
          {label}
        </Text>
      )}

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => !disabled && onValueChange(!value)}
        disabled={disabled}
        className={`flex-row items-center justify-between ${
          disabled ? "opacity-60" : ""
        }`}
      >
        <View
          className={`w-12 h-7 rounded-full px-1 justify-center ${
            value ? "bg-blue-600" : "bg-gray-300"
          }`}
        >
          <Animated.View
            style={{
              transform: [{ translateX }],
            }}
            className="w-5 h-5 bg-white rounded-full shadow-sm"
          />
        </View>

        <Text
          className={`ml-3 text-sm font-medium ${
            value ? "text-blue-600" : "text-gray-500"
          }`}
        >
          {value ? activeText : inactiveText}
        </Text>
      </TouchableOpacity>

      {error && <Text className="text-red-500 text-xs mt-1">{error}</Text>}
    </View>
  );
};

export default FormSwitch;
