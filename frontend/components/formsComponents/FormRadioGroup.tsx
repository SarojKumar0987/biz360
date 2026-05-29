import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface RadioOption {
  label: string;
  value: string;
}

interface FormRadioGroupProps {
  label?: string;
  options: RadioOption[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  error?: string;
  marginBottom?:number;
  direction?: "row" | "column"; // allow horizontal or vertical layout
}

const FormRadioGroup: React.FC<FormRadioGroupProps> = ({
  label,
  options,
  selectedValue,
  onValueChange,
  error,
  direction = "column",
  marginBottom=0
}) => {
  return (
    <View className=" w-full" style={{marginBottom:marginBottom}}>
      {/* Label */}
      {label && (
        <Text className="text-sm font-semibold text-gray-700 mb-2">
          {label}
        </Text>
      )}

      {/* Radio Options */}
      <View
        className={`flex ${direction === "row" ? "flex-row flex-wrap" : "flex-col"} gap-3`}
      >
        {options.map((option) => {
          const isSelected = selectedValue === option.value;

          return (
            <TouchableOpacity
              key={option.value}
              activeOpacity={0.7}
              onPress={() => onValueChange(option.value)}
              className="flex-row items-center"
            >
              <View
                className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                  isSelected ? "border-blue-600" : "border-gray-400"
                }`}
              >
                {isSelected && (
                  <View className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                )}
              </View>
              <Text
                className={`text-base ${
                  isSelected ? "text-blue-600 font-medium" : "text-gray-700"
                }`}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Error message */}
      {error && <Text className="text-red-500 text-xs mt-1">{error}</Text>}
    </View>
  );
};

export default FormRadioGroup;
