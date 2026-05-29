import IconTextButton from "@/components/custom/IconTextButton";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import { Formik, FormikProps } from "formik";
import React, { useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";

import StatusBadge from "@/components/statusBadge/StatusBadge";
import {
  buildCancelValidationSchema,
  invoiceCancelFields,
  invoiceCancelInitialValues,
} from "../invoiceCancelField";
import ModalHeader from "../modal/ModalHeader";

interface Props {
  onSubmit: (values: any, resetForm: () => void) => void;
  onClose: () => void;
  apiErrorMessage?: string;
  setApiErrorMessage?: (msg: string) => void;
  rowData: any;
  fromPage?: string;
  isLoading?: boolean;
  label?: string;
}

export default function InvoiceCancelForm({
  onSubmit,
  onClose,
  apiErrorMessage = "",
  setApiErrorMessage = () => {},
  rowData,
  isLoading,
  fromPage,
  label,
}: Props) {
  const formikRef = useRef<FormikProps<any>>(null);
  const getModalTitle = (fromPage: string | undefined) => {
    switch (fromPage) {
      case "PAYMENTS_REQUEST":
        return "Payment Request Reject";

      case "PAYMENTS_CANCEL":
        return "Payment Request Cancel";
      case "REQUEST_REJECT":
        return "Payment Request Reject";
      case "REQUEST_CONFIRM":
        return "Payment Request Confirm";

      default:
        return label || "Cancel Request";
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ModalHeader title={getModalTitle(fromPage)} onClose={onClose} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          <CancelFormBody
            formikRef={formikRef}
            onSubmit={onSubmit}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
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
type CancelFormBodyProps = {
  formikRef: React.RefObject<FormikProps<any>>;
  onSubmit: (values: any, resetForm: () => void) => void;
  apiErrorMessage?: string;
  setApiErrorMessage?: (msg: string) => void;
};
const CancelFormBody: React.FC<CancelFormBodyProps> = ({
  formikRef,
  onSubmit,
  apiErrorMessage,
  setApiErrorMessage,
}: any) => {
  return (
    <Formik
      innerRef={formikRef}
      initialValues={invoiceCancelInitialValues}
      validationSchema={buildCancelValidationSchema()}
      onSubmit={(values, { resetForm }) => {
        onSubmit(values, resetForm);
      }}
      component={({
        values,
        handleChange,
        touched,
        errors,
        setFieldValue,
      }: any) => (
        <View style={{}}>
          <Text className="text-sm text-gray-600 mb-5">
            Please Enter Request Details.
          </Text>

          {invoiceCancelFields.map((field) => (
            <View key={field.name} className=" flex-1">
              <FormTextInput
                keyboardType={field.keyboardType}
                maxLength={field.maxLength}
                inputType={field.inputType}
                label={field.label}
                value={values[field.name]}
                onChangeText={handleChange(field.name)}
                error={
                  touched[field.name] && errors[field.name]
                    ? String(errors[field.name])
                    : ""
                }
                numberOfLines={field.type === "textarea" ? 4 : 1}
                multiline={field.type === "textarea"}
              />
            </View>
          ))}

          {apiErrorMessage ? (
            <View>
              <StatusBadge
                message={apiErrorMessage}
                type="error"
                onClose={() => setApiErrorMessage?.("")}
              />
            </View>
          ) : null}
        </View>
      )}
    />
  );
};
