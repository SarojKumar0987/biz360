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
import PaymentLinkSuccess from "./PaymentLinkSuccess";

const PaymentLinkModal = ({ visible, onClose }: any) => {
  const { width } = useWindowDimensions();

  const modalWidth = width < 600 ? "92%" : width < 900 ? "80%" : 720;

  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    invoiceNo: "",
    buyerName: "",
    totalAmount: "",
    mode: "FULL",
    dueDate: "",
    requestAmount: "",
  });

  const setField = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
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
                  Payment Link
                </Text>

                <Pressable onPress={onClose}>
                  <Ionicons name="close" size={22} color="#6b7280" />
                </Pressable>
              </View>

              <ScrollView>
                {/* FORM SCREEN */}
                {step === 1 && (
                  <View className="px-6 py-6">
                    <Text className="text-xl font-semibold mb-5">
                      Please enter required details to generate Payment Link
                    </Text>

                    <View className="flex-col md:flex-row gap-4">
                      <View className="flex-1">
                        <FormTextInput
                          label="Invoice No"
                          value={form.invoiceNo}
                          onChangeText={(v) => setField("invoiceNo", v)}
                        />
                      </View>

                      <View className="flex-1">
                        <FormTextInput
                          label="Buyer Name"
                          value={form.buyerName}
                          onChangeText={(v) => setField("buyerName", v)}
                        />
                      </View>
                    </View>

                    <View className="flex-col md:flex-row gap-4 mt-4">
                      <View className="flex-1">
                        <FormTextInput
                          label="Total Amount"
                          value={form.totalAmount}
                          onChangeText={(v) => setField("totalAmount", v)}
                        />
                      </View>

                      <View className="flex-1">
                        <FormSelect
                          label="Amount Request Mode"
                          selectedValue={form.mode}
                          options={[
                            { label: "Full", value: "FULL" },
                            { label: "Partial", value: "PARTIAL" },
                          ]}
                          onValueChange={(v) => setField("mode", v)}
                        />
                      </View>
                    </View>

                    <View className="flex-col md:flex-row gap-4 mt-4">
                      <View className="flex-1">
                        <FormTextInput
                          label="Due Date"
                          value={form.dueDate}
                          onChangeText={(v) => setField("dueDate", v)}
                        />
                      </View>

                      <View className="flex-1">
                        <FormTextInput
                          label="Enter Request Amount"
                          value={form.requestAmount}
                          onChangeText={(v) => setField("requestAmount", v)}
                        />
                      </View>
                    </View>

                    <Text className="text-red-500 mt-4 font-semibold">
                      Outstanding Amount to be received : ₹44553.00
                    </Text>

                    <View className="flex-col md:flex-row gap-3 mt-6">
                      <Pressable
                        onPress={() => setStep(2)}
                        className="flex-1 bg-indigo-600 py-3 rounded-md items-center"
                      >
                        <Text className="text-white font-semibold">
                          Create Payment Link
                        </Text>
                      </Pressable>

                      <Pressable className="flex-1 bg-green-500 py-3 rounded-md items-center">
                        <Text className="text-white font-semibold">
                          Request Manual Payment
                        </Text>
                      </Pressable>

                      <Pressable className="flex-1 bg-red-500 py-3 rounded-md items-center">
                        <Text className="text-white font-semibold">
                          Not willing to Create
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                )}

                {/* SUCCESS SCREEN */}
                {step === 2 && (
                  <PaymentLinkSuccess
                    amount="14,50,250.00"
                    link="https://payment.link/abc123"
                    onEdit={() => setStep(1)}
                  />
                )}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default PaymentLinkModal;
