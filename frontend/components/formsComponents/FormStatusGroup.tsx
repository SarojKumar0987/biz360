import React from "react";
import { View, Text, TouchableOpacity } from "react-native";

interface StatusOption {
  label: string;
  value: string;
}

interface FormStatusGroupProps {
  label?: string;
  options: StatusOption[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  error?: string;
}

const FormStatusGroup: React.FC<FormStatusGroupProps> = ({
  label,
  options,
  selectedValue,
  onValueChange,
  error,
}) => {
  return (
    <View className="mb-5 w-full">
      {label && (
        <Text className="text-sm font-semibold text-gray-700 mb-2">
          {label}
        </Text>
      )}

      <View className="flex-row flex-wrap border border-gray-300 rounded-xl overflow-hidden">
        {options.map((option, index) => {
          const isSelected = selectedValue === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              onPress={() => onValueChange(option.value)}
              activeOpacity={0.7}
              className={`flex-1 py-3 items-center justify-center ${
                isSelected ? "bg-blue-600" : "bg-white"
              } ${index !== options.length - 1 ? "border-r border-gray-300" : ""}
              `}
            >
              <Text
                className={`text-sm font-medium ${
                  isSelected ? "text-white" : "text-gray-700"
                }`}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {error && <Text className="text-red-500 text-xs mt-1">{error}</Text>}
    </View>
  );
};

export default FormStatusGroup;
