import IconTextButton from "@/components/custom/IconTextButton";
import CustomDatePicker from "@/components/formsComponents/CustomDatePicker";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import { formatInDateOnly } from "@/utility/commonMethod";
import { Formik, FormikProps } from "formik";
import React, { useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import {
  buildManualPaymentDetailsFormValidationSchema,
  manualPaymentDetailsFields,
  manualPaymentDetailsInitialValues,
} from "../manualPaymentDetailsFields";
import ModalHeader from "../modal/ModalHeader";

interface Props {
  onSubmit: (values: any, resetForm: () => void) => void;
  onClose: () => void;
  initialValues?: any;
  apiErrorMessage?: string;
  setApiErrorMessage?: (msg: string) => void;
  rowData: any;
  isLoading: boolean;
  isEditMode: boolean;
}

export default function ManualPaymentDetailsForm({
  onSubmit,
  onClose,
  initialValues,
  apiErrorMessage = "",
  setApiErrorMessage = () => {},
  rowData,
  isLoading,
  isEditMode,
}: Props) {
  const formikRef = useRef<FormikProps<any>>(null);
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  // const formInitialValues = {
  //   ...manualPaymentDetailsInitialValues,
  //   invoice_no: rowData?.invoice_number || "",
  //   buyer_name: rowData?.buyer_info?.customer_name || "",
  //   total_amount: rowData?.total_amount || "",
  //   due_date: formatInDateOnly(rowData?.due_date) || "",
  //   // next_due_date: formatInDateOnly(rowData?.due_date) || "",
  //   bank_details:
  //     JSON.parse(rowData?.bank_details || "{}")?.account_number || "",
  // };
  const invoiceData = isEditMode ? rowData?.sales_invoice : rowData;

  const formInitialValues = {
    ...manualPaymentDetailsInitialValues,
    invoice_no: invoiceData?.invoice_number || "",
    buyer_name: invoiceData?.buyer_info?.customer_name || "",
    total_amount: invoiceData?.total_amount || "",
    due_date: formatInDateOnly(invoiceData?.due_date) || "",
    bank_details:
      JSON.parse(invoiceData?.bank_details || "{}")?.account_number || "",
    // edit mode specific
    request_mode: isEditMode ? rowData?.request_mode || "" : "",

    remarks: isEditMode ? rowData?.remarks || "" : "",
    request_amount: isEditMode ? rowData?.request_amount || "" : "",
    due_amount: isEditMode ? rowData?.due_amount || "" : "",
    next_due_date: isEditMode
      ? rowData?.next_due_date
        ? new Date(rowData.next_due_date)
        : ""
      : "",
  };
  return (
    <>
      <ModalHeader
        title={
          isEditMode
            ? "Edit Manual Payment Request"
            : "Send Manual Payment Request"
        }
        onClose={() => onClose()}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        {/* FORM SCROLL AREA */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          // contentContainerStyle={{ paddingBottom: 0 }} //  footer height
          className="flex-1"
        >
          <Formik
            innerRef={formikRef}
            initialValues={formInitialValues}
            enableReinitialize
            validationSchema={buildManualPaymentDetailsFormValidationSchema()}
            onSubmit={(values, { resetForm }) => {
              onSubmit(values, resetForm);
            }}
          >
            {({ values, handleChange, touched, errors, setFieldValue }) => (
              <View className="bg-white p-5 rounded-xl">
                <Text className="text-sm md:text-base text-gray-600 mb-5">
                  {isEditMode ? "Edit" : "Send"} Manual Payment Request to buyer
                  by filling the details below. The buyer will receive an email
                  with the payment request and can make the payment using the
                  link provided in the email.
                </Text>

                <View className="flex-row flex-wrap justify-between ">
                  {manualPaymentDetailsFields.map((field) => {
                    if (field.type === "date") {
                      return (
                        <View key={field.name} className="w-[48%]">
                          <CustomDatePicker
                            placeholder={field.label}
                            label={field.label}
                            value={values[field.name]}
                            onChange={(val) => {
                              console.log("Selected date:", val);
                              setFieldValue(field.name, val);
                            }}
                            // disablePastDates={
                            //   invPrefData?.backdated_invoice === false
                            // }

                            error={
                              errors[field.name]
                                ? errors[field.name]
                                : undefined
                            }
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
                            onValueChange={(val: any) => {
                              setFieldValue(field.name, val);
                              if (
                                field.name === "request_mode" &&
                                val === "Full"
                              ) {
                                const total = Number(values.total_amount || 0);
                                const paid = Number(
                                  invoiceData?.paid_amount || 0,
                                );

                                const remaining = Math.max(total - paid, 0);

                                setFieldValue(
                                  "request_amount",
                                  remaining.toFixed(2).toString(),
                                );
                                setFieldValue("due_amount", "0");
                              }
                            }}
                            error={
                              errors[field.name]
                                ? errors[field.name]
                                : undefined
                            }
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
                          numberOfLines={field.type === "textarea" ? 4 : 1}
                          multiline={field.type === "textarea"}
                          onChangeText={(val) => {
                            if (field.name === "request_amount") {
                              const decimalRegex = /^\d*(\.\d{0,2})?$/;

                              if (!decimalRegex.test(val)) {
                                return;
                              }

                              const total = Number(values.total_amount || 0);
                              const paid = Number(
                                invoiceData?.paid_amount || 0,
                              );

                              const remaining = Math.max(total - paid, 0);

                              const entered = Number(val || 0);

                              // prevent exceeding remaining amount
                              if (entered > remaining) {
                                setFieldValue(
                                  "request_amount",
                                  remaining.toFixed(2).toString(),
                                );
                                setFieldValue("due_amount", "0");
                                return;
                              }

                              handleChange(field.name)(val);

                              const due = remaining - entered;

                              setFieldValue(
                                "due_amount",
                                due >= 0 ? due.toFixed(2) : "0",
                              );
                              return;
                            }

                            handleChange(field.name)(val);
                          }}
                          error={
                            errors[field.name] ? errors[field.name] : undefined
                          }
                        />
                      </View>
                    );
                  })}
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
          <IconTextButton
            title="Cancel"
            onPress={onClose}
            className="px-6"
            bgColor="bg-red-500"
          />
          <IconTextButton
            title={
              isEditMode ? "Update Manual Payment" : "Request Manual Payment"
            }
            bgColor="bg-purple-600"
            className="px-6"
            // onPress={submitForm}
            onPress={() => formikRef.current?.submitForm()}
            loading={isLoading}
          />
        </View>
      </KeyboardAvoidingView>
    </>
  );
}
