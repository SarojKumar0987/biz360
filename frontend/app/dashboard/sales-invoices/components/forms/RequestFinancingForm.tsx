import IconTextButton from "@/components/custom/IconTextButton";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import { Formik, FormikProps } from "formik";
import React, { useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";

import {
  buildFinancingValidationSchema,
  financingFields,
  financingInitialValues,
} from "../financingFields";
import ModalHeader from "../modal/ModalHeader";

interface Props {
  onSubmit: (values: any, resetForm: () => void) => void;
  onClose: () => void;
  apiErrorMessage?: string;
  setApiErrorMessage?: (msg: string) => void;
  rowData: any;
  isLoading: boolean;
  label?: string;
  isEditMode?: boolean;
}

export default function RequestFinancingForm({
  onSubmit,
  onClose,
  apiErrorMessage = "",
  setApiErrorMessage = () => {},
  rowData,
  isLoading,
  label,
  isEditMode = false,
}: Props) {
  const formikRef = useRef<FormikProps<any>>(null);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [formValues, setFormValues] = React.useState<any>(null);
  const resetFormRef = React.useRef<() => void>();
  const getRowData = isEditMode ? rowData.invoice : rowData || {};
  const formInitialValues = {
    ...financingInitialValues,
    invoice_no: getRowData?.invoice_number || "",
    buyer_name: getRowData?.buyer_info?.customer_name || "",
    total_amount: getRowData?.total_amount || "",
    financing_type: "INTERNAL",
    finance_amount: isEditMode ? rowData.requested_amount || 0 : "",

    // financing_tenure: isEditMode ? rowData.tenure_days || "" : "",
    due_amount: isEditMode
      ? Number(getRowData.total_amount || 0) -
          Number(getRowData.paid_amount || 0) -
          Number(rowData.requested_amount || 0) || ""
      : "",
  };

  return (
    <>
      <ModalHeader
        title={
          showConfirm
            ? `Confirm Invoice Financing ${isEditMode ? "Edit" : "New"} Request`
            : label || "Request Financing"
        }
        onClose={onClose}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          <Formik
            innerRef={formikRef}
            initialValues={formInitialValues}
            validationSchema={buildFinancingValidationSchema()}
            onSubmit={(values, { resetForm }) => {
              setFormValues(values);
              resetFormRef.current = resetForm;
              setShowConfirm(true);
            }}
          >
            {({ values, handleChange, touched, errors, setFieldValue }) => {
              if (showConfirm) {
                return (
                  <View className="bg-white p-5 rounded-xl">
                    <Text className="text-sm text-gray-600 mb-4">
                      You are about to request financing for the selected
                      invoice. This request will be submitted for:
                    </Text>

                    <Text className="text-sm text-gray-700 font-semibold">
                      • Eligibility validation
                    </Text>
                    <Text className="text-sm text-gray-700 font-semibold">
                      • In-principle limit check (if applicable)
                    </Text>
                    <Text className="text-sm text-gray-700 font-semibold">
                      • Lender or finance partner approval
                    </Text>

                    <Text className="text-sm text-gray-600 mt-4">
                      Once submitted, the request cannot be edited.
                    </Text>

                    <View className="mt-5 flex-row justify-between">
                      {/* Left Column */}
                      <View className="w-[48%]">
                        <Text className="font-semibold">
                          Invoice Number:{" "}
                          <Text className="font-normal">
                            {values.invoice_no}
                          </Text>
                        </Text>

                        <Text className="font-semibold mt-1">
                          Requested Financing Amount:{" "}
                          <Text className="font-normal">
                            ₹ {values.finance_amount}-/
                          </Text>
                        </Text>

                        <Text className="font-semibold mt-1">
                          Buyer Name:{" "}
                          <Text className="font-normal">
                            {values.buyer_name}
                          </Text>
                        </Text>
                      </View>

                      {/* Right Column */}
                      <View className="w-[48%]">
                        <Text className="font-semibold">
                          Invoice Amount:{" "}
                          <Text className="font-normal">
                            ₹ {values.total_amount}-/
                          </Text>
                        </Text>

                        {/* <Text className="font-semibold mt-1">
                          Financing Tenure:{" "}
                          <Text className="font-normal">
                            {values.financing_tenure} days
                          </Text>
                        </Text> */}
                      </View>
                    </View>
                    {apiErrorMessage ? (
                      <View className="mt-3">
                        <StatusBadge
                          message={apiErrorMessage}
                          type="error"
                          onClose={() => setApiErrorMessage?.("")}
                        />
                      </View>
                    ) : null}
                  </View>
                );
              }
              return (
                <View className="bg-white p-5 rounded-xl">
                  <Text className="text-sm text-gray-600 mb-5">
                    You can raise an invoice financing request by submitting the
                    details below. Your request will be forwarded to our lending
                    partners for evaluation and approval as per their respective
                    terms and conditions. Applicable charges may be deducted,
                    and funds will be credited to your account once the request
                    is approved.
                  </Text>

                  <View className="flex-row flex-wrap justify-between ">
                    {financingFields.map((field) => {
                      if (field.type === "select") {
                        return (
                          <View key={field.name} className="w-[48%]">
                            <FormSelect
                              disabled={field.disabled}
                              label={field.label}
                              options={field.option ?? []}
                              selectedValue={values[field.name]}
                              onValueChange={(val: any) =>
                                setFieldValue(field.name, val)
                              }
                              error={touched[field.name] && errors[field.name]}
                            />
                          </View>
                        );
                      }

                      return (
                        <View
                          key={field.name}
                          className={
                            field.type === "textarea" ? "w-full" : "w-[48%]"
                          }
                        >
                          <FormTextInput
                            disabled={field.disabled}
                            keyboardType={field.keyboardType}
                            maxLength={field.maxLength}
                            inputType={field.inputType}
                            label={field.label}
                            value={values[field.name]}
                            onChangeText={(val) => {
                              const decimalRegex = /^\d*(\.\d{0,2})?$/;

                              if (field.name === "finance_amount") {
                                if (!decimalRegex.test(val)) {
                                  return;
                                }
                                // setFieldValue(field.name, val);

                                const total = Number(values.total_amount || 0);
                                const entered = Number(val || 0);
                                const paid = Number(rowData?.paid_amount || 0);
                                const maxReceivable = total - paid;

                                // prevent exceeding remaining amount
                                if (entered > maxReceivable) {
                                  setFieldValue(
                                    "finance_amount",
                                    maxReceivable.toFixed(2),
                                  );
                                  setFieldValue("due_amount", "0");
                                  return;
                                }

                                const due = maxReceivable - entered;

                                setFieldValue(
                                  "due_amount",
                                  due >= 0 ? due.toFixed(2) : "0",
                                );
                                setFieldValue("finance_amount", val);
                                return;
                              }

                              handleChange(field.name)(val);
                            }}
                            error={touched[field.name] && errors[field.name]}
                            numberOfLines={field.type === "textarea" ? 3 : 1}
                            multiline={field.type === "textarea"}
                          />
                        </View>
                      );
                    })}
                  </View>

                  {Number(rowData.paid_amount) > 0 && (
                    <Text className="text-green-600 mt-3 text-lg font-semibold ">
                      Remaining outstanding amount is ₹{" "}
                      {Number(rowData.paid_amount || 0).toFixed(2)}
                      -/.
                    </Text>
                  )}

                  {Number(values.finance_amount) > 0 && (
                    <Text className="text-red-600 mt-3 text-lg font-semibold ">
                      Remaining outstanding amount is ₹{" "}
                      {Number(values.due_amount || 0).toFixed(2)}
                      -/.
                    </Text>
                  )}
                </View>
              );
            }}
          </Formik>
        </ScrollView>

        <View className="flex-row justify-end gap-3 px-4 py-3 bg-white border-t border-gray-200">
          <IconTextButton
            title={showConfirm ? "Back" : "Cancel"}
            onPress={() => {
              if (showConfirm) {
                setShowConfirm(false); // confirm screen se form par wapas
              } else {
                onClose(); // modal close
              }
            }}
            className="px-6"
            bgColor="bg-red-500"
          />

          <IconTextButton
            title={
              showConfirm
                ? "Confirm"
                : isEditMode
                  ? "Update Financing"
                  : "Request Financing"
            }
            bgColor="bg-purple-600"
            className="px-6"
            onPress={() => {
              if (showConfirm) {
                onSubmit(formValues, resetFormRef.current || (() => {}));
              } else {
                formikRef.current?.handleSubmit(); // validation + showConfirm
              }
            }}
            loading={isLoading}
          />
        </View>
      </KeyboardAvoidingView>
    </>
  );
}
