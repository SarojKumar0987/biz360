import React from "react";
import { Portal } from "react-native-paper";

import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  useWindowDimensions,
  View,
} from "react-native";

const ReusableModal = ({
  visible,
  onClose,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  return (
    <Modal visible={visible} transparent animationType="fade">
      {/* OVERLAY */}
      <Pressable className="absolute inset-0 bg-black/40" onPress={onClose} />

      {/* MODAL CONTAINER */}
      <Portal.Host>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          className={`flex-1 md:p-0 p-5  ${
            // isMobile
            //   ? "justify-end"
            //   :
            "items-center justify-center"
          } `}
          pointerEvents="box-none"
        >
          {/* MODAL BOX */}
          <View
            className={`bg-white ${
              isMobile
                ? "w-full max-h-[90%] rounded-2xl"
                : "w-[900px] max-h-[85%] rounded-xl"
            } p-8 md:p-10`}
            pointerEvents="auto"
          >
            {children}
          </View>
        </KeyboardAvoidingView>
      </Portal.Host>
    </Modal>
  );
};

export default ReusableModal;
