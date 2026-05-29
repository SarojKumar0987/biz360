import React from "react";
import { Text, View } from "react-native";

const ModalHeader = ({
  title,
  onClose,
}: {
  title: string;
  onClose: () => void;
}) => {
  return (
    <View className="flex-row items-center justify-center  mb-4">
      <Text className="text-2xl font-bold text-indigo-600">
        {title}
      </Text>
      {/* <TouchableOpacity onPress={onClose}>
        <Ionicons name="close" size={22} />
      </TouchableOpacity> */}
    </View>
  );
};

export default ModalHeader;
