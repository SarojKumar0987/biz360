import React from "react";
import { View, Text, Pressable } from "react-native";
import { Plus } from "lucide-react-native";

interface EmptyStateProps {
  message: string;
  actionText?: string;
  onAction?: () => void;
}

const EmptyState = ({
  message,
  actionText = "Add",
  onAction,
}: EmptyStateProps) => {
  return (
    <View className="flex-1 items-center justify-center py-16 px-6">
      <Text className="text-gray-500 text-sm md:text-base text-center">
        {message}
      </Text>

      {onAction && (
        <Pressable
          onPress={onAction}
          className="flex-row items-center mt-2"
        >
          {/* <Plus size={16} color="#6366f1" /> */}
          <Text className="text-indigo-600 font-medium ml-1">
            {actionText}
          </Text>
        </Pressable>
      )}
    </View>
  );
};

export default EmptyState;
