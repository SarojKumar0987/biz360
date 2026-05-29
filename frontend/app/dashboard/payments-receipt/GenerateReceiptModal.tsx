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

const GenerateReceiptModal = ({ visible, onClose }: any) => {
  const { width } = useWindowDimensions();

  const modalWidth =
    width < 600
      ? "92%" // mobile
      : width < 900
        ? "80%" // tablet
        : 700; // desktop

  const [form, setForm] = useState({
    paymentAmount: "5000",
    paymentDate: "10 May 2024",
    paymentMode: "UPI",
    transactionId: "",
    internalNote: "",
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
              style={{ width: modalWidth, maxHeight: "90%" }}
              className="bg-white rounded-xl overflow-hidden shadow-xl"
            >
              {/* Header */}
              <View className="px-6 py-4 border-b border-gray-200 flex-row justify-between items-center">
                <Text className="text-lg font-semibold text-gray-800">
                  Generate Receipt
                </Text>

                <Pressable onPress={onClose}>
                  <Ionicons name="close" size={22} color="#6b7280" />
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Body */}
                <View className="px-6 py-5">
                  {/* Payment Info */}
                  <View className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-5">
                    <View className="flex-row justify-between">
                      <Text className="text-gray-600">Payment ID</Text>
                      <Text className="font-semibold text-gray-800">
                        PAY123456
                      </Text>
                    </View>

                    <View className="flex-row justify-between mt-1">
                      <Text className="text-gray-600">Invoice No</Text>
                      <Text className="font-semibold text-gray-800">
                        INV001
                      </Text>
                    </View>
                  </View>

                  {/* Responsive rows */}
                  <View className="flex-col md:flex-row gap-4">
                    <View className="flex-1">
                      <FormTextInput
                        label="Payment Amount"
                        value={form.paymentAmount}
                        disabled
                      />
                    </View>

                    <View className="flex-1">
                      <FormTextInput
                        label="Payment Date"
                        value={form.paymentDate}
                        disabled
                      />
                    </View>
                  </View>

                  <View className="flex-col md:flex-row gap-4 mt-4">
                    <View className="flex-1">
                      <FormSelect
                        label="Payment Mode"
                        selectedValue={form.paymentMode}
                        options={[
                          { label: "UPI", value: "UPI" },
                          { label: "Cash", value: "CASH" },
                          { label: "Bank Transfer", value: "BANK" },
                        ]}
                        onValueChange={(val) => setField("paymentMode", val)}
                      />
                    </View>

                    <View className="flex-1">
                      <FormTextInput
                        label="Transaction ID"
                        placeholder="Enter transaction id"
                        value={form.transactionId}
                        onChangeText={(val) => setField("transactionId", val)}
                      />
                    </View>
                  </View>

                  <View className="mt-4">
                    <FormTextInput
                      label="Internal Note (Optional)"
                      placeholder="Enter internal note"
                      multiline
                      numberOfLines={4}
                      value={form.internalNote}
                      onChangeText={(val) => setField("internalNote", val)}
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

                <Pressable className="px-6 py-2 bg-blue-600 rounded-md">
                  <Text className="text-white font-semibold">
                    Generate Receipt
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

export default GenerateReceiptModal;
