import FormTextInput from "@/components/formsComponents/FormTextInput";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableWithoutFeedback,
  View,
  useWindowDimensions,
} from "react-native";

interface Props {
  visible: boolean;
  onClose: () => void;
  onSubmit: (remarks: string) => void;
  action: "accept" | "reject" | "negotiate";
}

const RemarksModal = ({ visible, onClose, onSubmit, action }: Props) => {
  const { width } = useWindowDimensions();
  const modalWidth = Math.min(width * 0.92, 600);

  const [remarks, setRemarks] = useState("");

  const handleSubmit = () => {
    if (!remarks.trim()) return;
    onSubmit(remarks.trim());
    setRemarks("");
  };

  //  dynamic UI
  const getTitle = () => {
    switch (action) {
      case "accept":
        return "Accept Bid";
      case "reject":
        return "Reject Bid";
      case "negotiate":
        return "Negotiate Bid";
      default:
        return "Remarks";
    }
  };

  const getPlaceholder = () => {
    switch (action) {
      case "accept":
        return "Enter acceptance remarks";
      case "reject":
        return "Enter rejection reason";
      case "negotiate":
        return "Enter negotiation details";
      default:
        return "Enter remarks";
    }
  };

  const getButtonText = () => {
    switch (action) {
      case "accept":
        return "Confirm Accept";
      case "reject":
        return "Confirm Reject";
      case "negotiate":
        return "Send Negotiation";
      default:
        return "Submit";
    }
  };

  const getButtonColor = () => {
    switch (action) {
      case "accept":
        return "bg-green-600";
      case "reject":
        return "bg-red-500";
      case "negotiate":
        return "bg-blue-600";
      default:
        return "bg-gray-600";
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-black/40 justify-center items-center px-3">
          <TouchableWithoutFeedback>
            <View
              style={{ width: modalWidth }}
              className="bg-white rounded-xl overflow-hidden"
            >
              {/* Header */}
              <View className="px-6 py-4 border-b border-gray-200 flex-row justify-between">
                <Text className="text-lg font-semibold">{getTitle()}</Text>

                <Pressable onPress={onClose}>
                  <Ionicons name="close" size={22} />
                </Pressable>
              </View>

              {/* Body */}
              <ScrollView className="px-6 py-5">
                <FormTextInput
                  label="Remarks"
                  placeholder={getPlaceholder()}
                  multiline
                  numberOfLines={4}
                  value={remarks}
                  onChangeText={setRemarks}
                />
              </ScrollView>

              {/* Footer */}
              <View className="border-t border-gray-200 px-6 py-4 flex-row justify-end gap-3">
                <Pressable
                  onPress={onClose}
                  className="px-5 py-2 border rounded-md"
                >
                  <Text>Cancel</Text>
                </Pressable>

                <Pressable
                  onPress={handleSubmit}
                  className={`px-6 py-2 rounded-md ${getButtonColor()}`}
                >
                  <Text className="text-white font-semibold">
                    {getButtonText()}
                  </Text>
                </Pressable>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default RemarksModal;