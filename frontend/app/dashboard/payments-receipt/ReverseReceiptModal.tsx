import FormSelect from "@/components/formsComponents/FormSelect";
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

const ReverseReceiptModal = ({ visible, onClose }: any) => {
  const { width } = useWindowDimensions();

  // responsive width
  const modalWidth = Math.min(width * 0.92, 700);

  const [form, setForm] = useState({
    reason: "DUPLICATE",
    reasonDetails: "",
  });

  const setField = (field: string, value: any) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-black/40 justify-center items-center px-3">
          <TouchableWithoutFeedback>
            <View
              style={{
                width: modalWidth,
                maxHeight: "90%",
              }}
              className="bg-white rounded-xl overflow-hidden shadow-xl"
            >
              {/* Header */}
              <View className="px-6 py-4 border-b border-gray-200 flex-row justify-between items-center">
                <Text className="text-lg font-semibold text-gray-800">
                  Reverse Receipt
                </Text>

                <Pressable onPress={onClose}>
                  <Ionicons name="close" size={22} color="#6b7280" />
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Body */}
                <View className="px-6 py-5">
                  {/* Receipt Info */}
                  <View className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-5">
                    <View className="flex-row justify-between">
                      <Text className="text-gray-600">Receipt No</Text>

                      <Text className="font-semibold text-gray-800">
                        REC/24-25/001
                      </Text>
                    </View>
                  </View>

                  {/* Reason */}
                  <FormSelect
                    label="Reason"
                    selectedValue={form.reason}
                    options={[
                      { label: "Duplicate Entry", value: "DUPLICATE" },
                      { label: "Wrong Amount", value: "WRONG_AMOUNT" },
                      { label: "Customer Request", value: "CUSTOMER_REQUEST" },
                    ]}
                    onValueChange={(val) => setField("reason", val)}
                  />

                  {/* Reason Details */}
                  <View className="mt-4">
                    <FormTextInput
                      label="Reason Details"
                      placeholder="Enter reversal reason..."
                      multiline
                      numberOfLines={4}
                      value={form.reasonDetails}
                      onChangeText={(val) => setField("reasonDetails", val)}
                    />
                  </View>
                </View>
              </ScrollView>

              {/* Footer */}
              <View className="border-t border-gray-200 px-6 py-4 flex-row justify-end gap-3">
                <Pressable
                  onPress={onClose}
                  className="px-5 py-2 border border-gray-300 rounded-md"
                >
                  <Text className="text-gray-700 font-medium">Cancel</Text>
                </Pressable>

                <Pressable
                  className="px-6 py-2 bg-blue-600 rounded-md"
                  style={{
                    shadowColor: "#2563eb",
                    shadowOpacity: 0.3,
                    shadowRadius: 4,
                  }}
                >
                  <Text className="text-white font-semibold">
                    Confirm Reversal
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

export default ReverseReceiptModal;
