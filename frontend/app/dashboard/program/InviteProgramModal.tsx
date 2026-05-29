import CustomDatePicker from "@/components/formsComponents/CustomDatePicker";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TouchableWithoutFeedback,
  View,
  useWindowDimensions,
} from "react-native";

interface Props {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: InviteForm) => void;
}

interface InviteForm {
  email: string;
  phone: string;
  maxUsage: string;
  autoApprove: boolean;
  expiryDate: any;
}

const InviteProgramModal = ({ visible, onClose, onSubmit }: Props) => {
  const { width } = useWindowDimensions();
  const modalWidth = Math.min(width * 0.92, 650);
  const isTabletOrDesktop = width >= 768;
  const fieldWidth = isTabletOrDesktop ? "48%" : "100%";

  const [form, setForm] = useState<InviteForm>({
    email: "",
    phone: "",
    maxUsage: "",
    autoApprove: false,
    expiryDate: null,
  });

  const setField = (field: keyof InviteForm, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const isValid = form.email && form.phone && form.maxUsage && form.expiryDate;

  const handleSubmit = () => {
    if (!isValid) return;
    onSubmit(form);

    setForm({
      email: "",
      phone: "",
      maxUsage: "",
      autoApprove: false,
      expiryDate: null,
    });
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-black/40 justify-center items-center px-3">
          <TouchableWithoutFeedback>
            <View
              style={{ width: modalWidth }}
              className="bg-white rounded-3xl overflow-hidden shadow-2xl"
            >
              {/* HEADER */}
              <View className="px-6 py-6 border-b border-gray-200 flex-row justify-between items-center">
                <View className="flex-row items-center gap-3">
                  <View className="bg-green-100 p-2 rounded-xl">
                    <Ionicons name="mail-outline" size={22} color="#16a34a" />
                  </View>

                  <View>
                    <Text className="text-xl font-bold">Invite Member</Text>
                    <Text className="text-gray-500 text-xs">
                      Send invitation to join this program
                    </Text>
                  </View>
                </View>

                <Pressable onPress={onClose}>
                  <Ionicons name="close" size={24} />
                </Pressable>
              </View>

              {/* BODY */}
              <ScrollView className="px-6 py-6">
                <View
                  className="flex-row flex-wrap justify-between"
                  style={{ gap: 16 }}
                >
                  {/* Email */}
                  <View style={{ width: fieldWidth }}>
                    <FormTextInput
                      label="Email Address *"
                      placeholder="Enter email"
                      value={form.email}
                      onChangeText={(val) => setField("email", val)}
                    />
                  </View>

                  {/* Phone */}
                  <View style={{ width: fieldWidth }}>
                    <FormTextInput
                      label="Phone Number *"
                      placeholder="Enter phone number"
                      keyboardType="phone-pad"
                      maxLength={10}
                      value={form.phone}
                      onChangeText={(val) => setField("phone", val)}
                    />
                  </View>

                  {/* Max Usage */}
                  <View style={{ width: fieldWidth }}>
                    <FormTextInput
                      label="Max Usage *"
                      placeholder="Usage limit"
                      keyboardType="numeric"
                      maxLength={5}
                      value={form.maxUsage}
                      onChangeText={(val) => setField("maxUsage", val)}
                    />
                  </View>

                  {/* Expiry Date (Your Custom Picker) */}
                  <View style={{ width: fieldWidth }}>
                    <CustomDatePicker
                      label="Expiry Date *"
                      value={form.expiryDate}
                      disablePastDates={true}
                      onChange={(val: any) => setField("expiryDate", val)}
                    />
                  </View>

                  {/* Auto Approve full width */}
                  <View style={{ width: "100%" }}>
                    <View className="bg-green-50 p-4 rounded-xl flex-row justify-between items-center mt-2">
                      <View className="flex-1 pr-4">
                        <Text className="font-semibold text-base">
                          Auto Approve
                        </Text>
                        <Text className="text-gray-500 text-xs mt-1">
                          User will be added instantly without approval
                        </Text>
                      </View>

                      <Switch
                        value={form.autoApprove}
                        onValueChange={(val) => setField("autoApprove", val)}
                      />
                    </View>
                  </View>
                </View>
              </ScrollView>

              {/* FOOTER */}
              <View className="border-t border-gray-200 px-6 py-4 flex-row justify-end gap-3">
                <Pressable
                  onPress={onClose}
                  className="px-6 py-3 border border-gray-300 rounded-xl"
                >
                  <Text className="font-semibold">Cancel</Text>
                </Pressable>

                <Pressable
                  disabled={!isValid}
                  onPress={handleSubmit}
                  className={`px-8 py-3 rounded-xl ${
                    isValid ? "bg-green-600" : "bg-gray-300"
                  }`}
                >
                  <Text className="text-white font-bold">Send Invitation</Text>
                </Pressable>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default InviteProgramModal;
