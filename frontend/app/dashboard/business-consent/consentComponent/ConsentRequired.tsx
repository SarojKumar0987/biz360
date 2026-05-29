import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ConsentRequiredProps {
  onConsentPress: () => void;
}

const ConsentRequired: React.FC<ConsentRequiredProps> = ({ onConsentPress }) => {
  return (
    <View className="flex-1 justify-center items-center mt-32">
      <Text className="text-2xl font-semibold text-gray-900 mb-4 text-center">
        Consent Required
      </Text>

      <Text className="text-gray-600 text-center max-w-xl mb-8">
        To proceed with onboarding, you need to provide consent on the
        Bharat Connect for business portal. Click the button below to continue.
      </Text>

      <TouchableOpacity
        className="bg-blue-600 px-8 py-3 rounded-lg"
        onPress={onConsentPress}
      >
        <Text className="text-white font-semibold text-base">
          Go To Consent
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default ConsentRequired;