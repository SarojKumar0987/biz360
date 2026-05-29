import IconTextButton from "@/components/custom/IconTextButton";
import { FormikProps } from "formik";
import React, { useRef } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";

import { FinanceDisburseBody } from "../FinanceDisburseBody";
import ModalHeader from "../modal/ModalHeader";

interface Props {
  onSubmit: (values: any) => void;
  onClose: () => void;
  apiErrorMessage?: string;
  setApiErrorMessage?: (msg: string) => void;
  rowData: any;
  isLoading?: boolean;
  label?: string;
  isEditMode?: boolean;
  loginSource?: string;
}

export default function MarkFinanceDisburseForm({
  onSubmit,
  onClose,
  apiErrorMessage = "",
  setApiErrorMessage = () => {},
  rowData,
  isLoading,
  label,
  isEditMode,
  loginSource,
}: Props) {
  const formikRef = useRef<FormikProps<any>>(null);

  const isAdmin = loginSource === "admin_login";

  return (
    <View style={{ flex: 1 }}>
      <ModalHeader title={label || "Disburse Financing"} onClose={onClose} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          <FinanceDisburseBody
            formikRef={formikRef}
            onSubmit={onSubmit}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
            rowData={rowData}
            isAdmin={isAdmin}
          />
        </ScrollView>

        <View className="flex-row justify-end gap-3 px-4 py-3 bg-white border-t border-gray-200">
          <IconTextButton title="Cancel" onPress={onClose} className="px-6" />
          <IconTextButton
            title="Submit"
            loading={isLoading}
            bgColor="bg-purple-600"
            className="px-6"
            onPress={() => formikRef.current?.handleSubmit()}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
