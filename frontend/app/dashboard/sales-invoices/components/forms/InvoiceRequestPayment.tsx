import IconTextButton from "@/components/custom/IconTextButton";
import React from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Text,
    View,
} from "react-native";

import ModalHeader from "../modal/ModalHeader";
import PaymentOptionCard from "../PaymentOptionCard";

interface Props {
  onSubmit: (values: any) => void;
  onClose: () => void;
  rowData: any;
}

export default function InvoiceRequestPayment({
  onSubmit,
  onClose,
  rowData,
}: Props) {
  return (
    <View style={{ flex: 1 }}>
      <ModalHeader title="Invoice Payment Request" onClose={onClose} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          className="flex-1 px-4 py-4"
        >
          {/* subtitle */}
          <Text className="text-gray-500 text-sm mb-4">
            Choose how you want to request payment from the buyer.
          </Text>

          <View className="flex-row gap-4">
            <PaymentOptionCard
              icon="link-outline"
              title="Send Payment Link"
              subtitle="Generate and share a secure payment link with the buyer."
              onPress={() => onSubmit("Payment_Link")}
            />

            <PaymentOptionCard
              icon="document-text-outline"
              title="Send Manual Payment Details"
              subtitle="Share bank details so buyer can make payment manually."
              onPress={() => onSubmit("Manual_Payment_Details")}
            />
          </View>
        </ScrollView>

        <View className="flex-row justify-end gap-3 px-4 py-3 bg-white border-t border-gray-200">
          <IconTextButton title="Cancel" onPress={onClose} className="px-6" />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
