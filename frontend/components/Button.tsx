import { ReactNode } from "react";
import { Text, TouchableOpacity } from "react-native";

type ButtonProps = {
  children: ReactNode;
  onPress?: () => void;
};

export function Button({ children, onPress }: ButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-blue-600 rounded-xl p-4 items-center"
    >
      <Text className="text-white font-bold text-lg">{children}</Text>
    </TouchableOpacity>
  );
}
