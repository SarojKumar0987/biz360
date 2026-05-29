import IconTextButton from "@/components/custom/IconTextButton";
import Checkbox from "@/components/formsComponents/Checkbox";
import CustomDatePicker from "@/components/formsComponents/CustomDatePicker";
import FormImagePicker from "@/components/formsComponents/FormImagePicker";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import { formatInDateOnly } from "@/utility/commonMethod";
import { Formik, FormikProps } from "formik";
import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import {
  buildManualPaymentFormValidationSchema,
  manualPaymentFields,
  manualPaymentInitialValues,
} from "../manualPaymentFields";
import ModalHeader from "../modal/ModalHeader";

interface Props {
  onSubmit: (values: any, resetForm: () => void) => void;
  onClose: () => void;
  initialValues?: any;
  apiErrorMessage?: string;
  setApiErrorMessage?: (msg: string) => void;
  rowData: any;
  isLoading: boolean;
}

export default function RecordManualPaymentForm({
  onSubmit,
  onClose,
  initialValues,
  apiErrorMessage = "",
  setApiErrorMessage = () => {},
  rowData,
  isLoading,
}: Props) {
  const formikRef = useRef<FormikProps<any>>(null);
  const [isChecked, setIsChecked] = useState(false);
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const getRowData =
    rowData?.isSellerBusiness === false ? rowData?.sales_invoice : rowData;
  const formInitialValues = {
    ...manualPaymentInitialValues,
    invoice_no: getRowData?.invoice_number || "",
    buyer_name: getRowData?.buyer_info?.customer_name || "",
    total_amount: getRowData?.total_amount || "",
    due_date: formatInDateOnly(getRowData?.due_date) || "",
    // next_due_date: formatInDateOnly(rowData?.due_date) || "",
    bank_details:
      JSON.parse(getRowData?.bank_details || "{}")?.account_number || "",
    bank_name: JSON.parse(getRowData?.bank_details || "{}")?.bank_name || "",
    // Buyer side

    // remarks: !rowData.isSellerBusiness ? rowData?.remarks || "" : "",
    received_amount: !rowData.isSellerBusiness
      ? rowData?.request_amount || ""
      : "",
    due_amount: !rowData.isSellerBusiness ? rowData?.due_amount || "" : "",
    proof_type: "IMAGE",
    payment_date: new Date(),
  };
  return (
    <>
      <ModalHeader title="Record Manual Payment" onClose={() => onClose()} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        {/* FORM SCROLL AREA */}
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          <Formik
            innerRef={formikRef}
            initialValues={formInitialValues}
            // enableReinitialize
            validationSchema={buildManualPaymentFormValidationSchema()}
            onSubmit={(values, { resetForm }) => {
              onSubmit(values, resetForm);
            }}
          >
            {({ values, handleChange, touched, errors, setFieldValue }) => (
              <View className="bg-white p-5 rounded-xl">
                <Text className="text-sm md:text-base text-gray-600 mb-5">
                  Use this option to record payments received outside the
                  platform, such as bank transfer, cash, cheque, or any other
                  settled invoice.
                </Text>

                <View className="flex-row flex-wrap justify-between ">
                  {manualPaymentFields.map((field) => {
                    if (field.type === "file") {
                      return (
                        <View key={field.name} className="w-[48%]">
                          <FormImagePicker
                            containerHeight={isMobile ? 149 : 135}
                            label={field.label}
                            value={values?.[field.name] ?? null}
                            onChange={async (file) =>
                              setFieldValue(field.name, file as any)
                            }
                            error={
                              touched[field.name] && errors[field.name]
                                ? errors[field.name]
                                : ""
                            }
                          />
                        </View>
                      );
                    }
                    if (field.type === "date") {
                      return (
                        <View key={field.name} className="w-[48%]">
                          <CustomDatePicker
                            placeholder={field.label}
                            label={field.label}
                            value={values[field.name]}
                            onChange={(val) => {
                              setFieldValue(field.name, val);
                            }}
                            // disablePastDates={
                            //   invPrefData?.backdated_invoice === false
                            // }
                            error={touched[field.name] && errors[field.name]}
                          />
                        </View>
                      );
                    }
                    if (field.type === "select") {
                      return (
                        <View key={field.name} className="w-[48%]">
                          <FormSelect
                            // disabled={!field.option?.length}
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
                      <View key={field.name} className={"w-[48%]"}>
                        <FormTextInput
                          disabled={field.disabled}
                          keyboardType={field.keyboardType}
                          maxLength={field.maxLength}
                          inputType={field.inputType}
                          label={field.label}
                          value={values[field.name]}
                          numberOfLines={field.type === "textarea" ? 6 : 1}
                          multiline={field.type === "textarea"}
                          onChangeText={(val: any) => {
                            const decimalRegex = /^\d*(\.\d{0,2})?$/;

                            if (field.name === "received_amount") {
                              if (!decimalRegex.test(val)) return;

                              setFieldValue(field.name, val);

                              const total = Number(values.total_amount || 0);
                              const entered = Number(val || 0);
                              const paid = Number(getRowData?.paid_amount || 0);

                              const maxReceivable = total - paid;

                              // prevent exceeding remaining amount
                              if (entered > maxReceivable) {
                                setFieldValue(
                                  "received_amount",
                                  maxReceivable.toFixed(2),
                                );
                                setFieldValue("due_amount", "0");
                                setFieldValue("request_amount", "0");
                                return;
                              }

                              const due = maxReceivable - entered;

                              setFieldValue(
                                "due_amount",
                                due >= 0 ? due.toFixed(2) : "0",
                              );
                              setFieldValue(
                                "request_amount",
                                entered.toFixed(2),
                              );
                              return;
                            }

                            setFieldValue(field.name, val);
                          }}
                          // onChangeText={(val) => {
                          //   if (field.name === "received_amount") {
                          //     const decimalRegex = /^\d*(\.\d{0,2})?$/;

                          //     if (!decimalRegex.test(val)) {
                          //       return;
                          //     }

                          //     const total = Number(values.total_amount || 0);
                          //     const entered = Number(val || 0);

                          //     // prevent exceeding total amount
                          //     if (entered > total) {
                          //       setFieldValue(
                          //         "received_amount",
                          //         total.toString(),
                          //       );
                          //       setFieldValue("due_amount", "0");
                          //       return;
                          //     }

                          //     handleChange(field.name)(val);

                          //     const due = total - entered;

                          //     setFieldValue(
                          //       "due_amount",
                          //       due >= 0 ? due.toFixed(2) : "0",
                          //     );
                          //     return;
                          //   }
                          //   handleChange(field.name)(val);
                          // }}
                          error={touched[field.name] && errors[field.name]}
                        />
                      </View>
                    );
                  })}
                </View>
                <View>
                  <Text style={{ fontSize: 12 }} className="mb-2">
                    Note:{" "}
                    <Text style={{ color: "red" }}>
                      Please review all details carefully. Once submitted, you
                      will not be able to make any changes.
                    </Text>
                  </Text>

                  <Checkbox
                    label="I confirm all details are correct"
                    checked={isChecked}
                    onChange={() => setIsChecked(!isChecked)}
                  />
                </View>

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

        {/*  STICKY FOOTER */}
        <View className="flex-row justify-end gap-3 px-4 py-3 bg-white border-t border-gray-200">
          <IconTextButton title="Cancel" onPress={onClose} className="px-6" />
          <IconTextButton
            disabled={!isChecked}
            title="Record Payment"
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
