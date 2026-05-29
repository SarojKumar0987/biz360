import React, { useState } from "react";
import {
  Image,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
  ImageSourcePropType,
} from "react-native";
import { Image as ImageIcon } from "lucide-react-native";

interface Props {
  title: string;
  description: string;
  buttonText: string;
  onPress?: () => void;
  backgroundImage?: ImageSourcePropType;
}

const InternalAddSectionCard: React.FC<Props> = ({
  title,
  description,
  buttonText,
  onPress,
  backgroundImage,
}) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [imageError, setImageError] = useState(false);

  const imageSource = backgroundImage;

  return (
    <View className="mt-8 bg-gray-200 rounded-xl p-6 overflow-hidden">

      {/* Decorative Background */}
      {!imageError ? (
        <Image
          source={imageSource}
          resizeMode="contain"
          onError={() => setImageError(true)}
          style={{
            position: "absolute",
            right: 0,
            bottom: 0,
            width: isMobile ? 180 : 320,
            height: isMobile ? 120 : 200,
            opacity: 0.35,
          }}
        />
      ) : (
        /* Placeholder Icon if image fails */
        <View
          style={{
            position: "absolute",
            right: 40,
            bottom: 30,
            opacity: 0.25,
          }}
        >
          <ImageIcon size={isMobile ? 80 : 120} color="#9CA3AF" />
        </View>
      )}

      {/* Content */}
      <View
        className={
          isMobile
            ? "flex-col items-start"
            : "flex-row items-center justify-between"
        }
      >
        <View className={isMobile ? "mb-4" : "flex-1 pr-4"}>
          <Text className="text-xl font-semibold text-gray-900 mb-2">
            {title}
          </Text>
          <Text className="text-sm text-gray-600">
            {description}
          </Text>
        </View>

        <TouchableOpacity
          onPress={onPress}
          className={`bg-purple-600 px-5 py-3 rounded-lg ${
            isMobile ? "w-full items-center" : ""
          }`}
        >
          <Text className="text-white font-medium">
            {buttonText}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default InternalAddSectionCard;
