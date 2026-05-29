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
  onSubmit: (reason: string) => void;
  action: "REJECT" | "REVOKE" | "RETURN";
}

const RejectReasonModal = ({ visible, onClose, onSubmit, action }: Props) => {
  const { width } = useWindowDimensions();

  const modalWidth = Math.min(width * 0.92, 600);

  const [form, setForm] = useState({
    reason: "DUPLICATE",
    reasonDetails: "",
  });

  const setField = (field: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = () => {
    const finalReason = form.reasonDetails || form.reason;

    if (!finalReason) return;

    onSubmit(finalReason);

    setForm({
      reason: "DUPLICATE",
      reasonDetails: "",
    });
  };

  const getTitle = () => {
    if (action === "REVOKE") return "Revoke Membership";
    if (action === "RETURN") return "Return Reason";
    return "Reject Membership";
  };

  const getLabel = () => {
    if (action === "REVOKE") return "Revoke Reason";
    if (action === "RETURN") return "Return Reason";
    return "Reject Reason";
  };

  const getButtonText = () => {
    if (action === "REVOKE") return "Confirm Revoke";
    if (action === "RETURN") return "Confirm Return";
    return "Confirm Reject";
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
                <View className="mt-4">
                  <FormTextInput
                    label={getLabel()}
                    placeholder="Enter rejection reason"
                    multiline
                    numberOfLines={4}
                    value={form.reasonDetails}
                    onChangeText={(val) => setField("reasonDetails", val)}
                  />
                </View>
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
                  className="px-6 py-2 bg-red-500 rounded-md"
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

export default RejectReasonModal;
