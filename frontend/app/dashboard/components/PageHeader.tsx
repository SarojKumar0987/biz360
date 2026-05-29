import CustomButton from "@/components/custom/CustomButton";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

type Props = {
  title: string;
  subtitle?: string;
  subtitleIcon?: keyof typeof Ionicons.glyphMap; //  dynamic icon
  showBackButton?: boolean;
  onBackPress?: () => void;
};

const PageHeader: React.FC<Props> = ({
  title,
  subtitle = "",
  subtitleIcon = "home-outline", // default icon
  showBackButton = false,
  onBackPress,
}) => {
  return (
    <View className="flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
      {/* Left */}
      <View>
        <Text className="text-2xl font-semibold text-gray-900">{title}</Text>

        {subtitle ? (
          <View className="flex-row items-center gap-2 mt-1">
            <Ionicons name={subtitleIcon} size={16} color="#2563eb" />
            <Text className="text-blue-600">{subtitle}</Text>
          </View>
        ) : null}
      </View>

      {/* Right */}
      {showBackButton && onBackPress ? (
        <CustomButton
          title="Back"
          iconName="arrow-back"
          gradient
          onPress={onBackPress}
        />
      ) : null}
    </View>
  );
};

export default PageHeader;
