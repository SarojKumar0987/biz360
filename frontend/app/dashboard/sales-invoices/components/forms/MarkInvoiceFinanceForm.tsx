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
  buildMarkInvoiceFinanceValidationSchema,
  getMarkInvoiceFinanceFields,
  markInvoiceFinanceInitialValues,
} from "../markInvoiceFinanceFields";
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
  loginSource?: string;
  lendersList?: any[];
}

export default function MarkInvoiceFinanceForm({
  onSubmit,
  onClose,
  apiErrorMessage = "",
  setApiErrorMessage = () => {},
  rowData,
  isLoading,
  label,
  isEditMode = false,
  loginSource,
  lendersList,
}: Props) {
  const formikRef = useRef<FormikProps<any>>(null);
  const getRowData = isEditMode ? rowData.invoice : rowData || {};
  const isAdmin = loginSource === "admin_login";
  const formInitialValues = {
    ...markInvoiceFinanceInitialValues,
    finance_amount: isAdmin
      ? rowData?.requested_amount || "0"
      : isEditMode
        ? rowData?.financed_amount || "0"
        : "",
    lender_name: isEditMode
      ? rowData?.lender_bank_details?.custom_lender_name
      : "",
    interest_rate: isEditMode ? rowData?.interest_rate : "",
    financing_tenure: isEditMode ? rowData?.tenure_days?.toString() : "",
    due_amount: isAdmin
      ? Number(rowData.invoice.total_amount || 0) -
          Number(rowData.invoice.paid_amount || 0) -
          Number(rowData.requested_amount || 0) || ""
      : isEditMode
        ? Number(getRowData.total_amount || 0) -
            Number(getRowData.paid_amount || 0) -
            Number(rowData.financed_amount || 0) || ""
        : "",
    collection_bank_name: isEditMode
      ? rowData?.lender_bank_details?.bank_name
      : "",
    collection_ifsc: isEditMode ? rowData?.lender_bank_details?.ifsc : "",
    collection_bank_account: isEditMode
      ? rowData?.lender_bank_details?.account_no
      : "",
    loan_reference_no: isEditMode
      ? rowData?.lender_bank_details?.loan_reference_no
      : "",
  };

  return (
    <>
      <ModalHeader
        title={label || "Mark Invoice as Finance"}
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
            validationSchema={buildMarkInvoiceFinanceValidationSchema()}
            onSubmit={(values, { resetForm }) => {
              onSubmit(values, resetForm);
            }}
          >
            {({ values, handleChange, touched, errors, setFieldValue }) => (
              <View className="bg-white p-5 rounded-xl">
                <Text className="text-sm text-gray-600 mb-5">
                  Record financing received for this invoice from an external
                  lender. This is used for reconciliation, reporting, and
                  repayment tracking.
                </Text>

                <View className="flex-row flex-wrap justify-between ">
                  {getMarkInvoiceFinanceFields(loginSource, lendersList).map(
                    (field) => {
                      if (field.type === "select") {
                        return (
                          <View key={field.name} className="w-[48%]">
                            <FormSelect
                              label={field.label}
                              options={field.option ?? []}
                              selectedValue={values[field.name]}
                              onValueChange={(val: any) => {
                                setFieldValue(field.name, val);
                                if (field.name === "lender_name") {
                                  const selectedLender = lendersList?.find(
                                    (item: any) => item.lender_id === val,
                                  );

                                  if (selectedLender) {
                                    setFieldValue(
                                      "collection_bank_name",
                                      selectedLender.bank_name,
                                    );
                                    setFieldValue(
                                      "collection_ifsc",
                                      selectedLender.ifsc_code,
                                    );
                                    setFieldValue(
                                      "collection_bank_account",
                                      selectedLender.account_number,
                                    );
                                  }
                                }
                              }}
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

                                const total = Number(
                                  getRowData.total_amount || 0,
                                );
                                const entered = Number(val || 0);
                                const paid = Number(
                                  getRowData?.paid_amount || 0,
                                );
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
                              } else if (field.name === "interest_rate") {
                                if (!decimalRegex.test(val)) {
                                  return;
                                }
                                const entered = Number(val || 0);
                                if (entered > 100) {
                                  setFieldValue("interest_rate", 100);
                                  return;
                                }
                                setFieldValue("interest_rate", val);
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
                    },
                  )}
                </View>

                {Number(getRowData.paid_amount) > 0 && (
                  <Text className="text-green-600 mt-3 text-lg font-semibold ">
                    Remaining outstanding amount is ₹{" "}
                    {Number(getRowData.paid_amount || 0).toFixed(2)}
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
          </Formik>
        </ScrollView>

        <View className="flex-row justify-end gap-3 px-4 py-3 bg-white border-t border-gray-200">
          <IconTextButton
            title="Cancel"
            onPress={onClose}
            className="px-6"
            bgColor="bg-red-500"
          />
          <IconTextButton
            title={
              isEditMode
                ? "Update Details"
                : isAdmin
                  ? "Proceed "
                  : "Confirm As Financed"
            }
            bgColor="bg-purple-600"
            className="px-6"
            onPress={() => formikRef.current?.handleSubmit()}
            loading={isLoading}
          />
        </View>
      </KeyboardAvoidingView>
    </>
  );
}
