import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

interface Props {
  title: string;
  editable?: boolean;
  children: React.ReactNode;
  onEditPress?: () => void;
  isEditState?: boolean;
}

export default function InfoInlineSection({
  title,
  editable = false,
  onEditPress,
  children,
  isEditState,
}: Props) {
  return (
    <View className="flex-1 pr-4">
      <View className="flex-row items-center mb-1">
        <Text className="text-sm font-bold text-purple-700">{title}</Text>

        {editable && isEditState && (
          <Pressable
            onPress={onEditPress}
            hitSlop={10}
            style={{ marginLeft: 14 }}
          >
            <Ionicons
              name="create-outline"
              size={22}
              color="#7e22ce"
              style={{ marginLeft: 14 }}
            />
          </Pressable>
        )}
      </View>

      <View className="gap-1">{children}</View>
    </View>
  );
}
