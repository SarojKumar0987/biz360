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
    buildDeliveryValidationSchema,
    deliveryFields,
    deliveryInitialValues,
} from "@/app/dashboard/add-item-invoice/components/createInvoiceComponents/logisticsDeliveryFields";
import IconTextButton from "@/components/custom/IconTextButton";
import CustomDatePicker from "@/components/formsComponents/CustomDatePicker";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import ModalHeader from "../modal/ModalHeader";

export default function InvoiceLogisticsForm({
  onSubmit,
  onClose,
  apiErrorMessage,
  setApiErrorMessage,
  isLoading,
  rowData,
  logisticsDetailsData,
}: any) {
  const formikRef = useRef<FormikProps<any>>(null);

  const getInitialValues = (data: any, rowData: any) => {
    return {
      ...deliveryInitialValues,

      invoice_id: rowData?.invoice_id,
      business_id: rowData?.business_id,

      delivery_type: data?.delivery_type || "",
      transporter_name: data?.transporter_name || "",
      transporter_gstin: data?.transporter_gstin || "",
      vehicle_number: data?.vehicle_number || "",
      lr_number: data?.lr_number || "",
      tracking_number: data?.tracking_number || "",

      dispatch_date: data?.dispatch_date
        ? data.dispatch_date
        : // .split("T")[0]
          "",

      expected_delivery_date: data?.expected_delivery_date
        ? data.expected_delivery_date
        : // .split("T")[0]
          "",

      distance_km: data?.distance_km?.toString() || "",
      delivery_notes: data?.delivery_notes || "",
    };
  };
  const formInitialValues = getInitialValues(logisticsDetailsData, rowData);

  return (
    <View style={{ flex: 1 }}>
      <ModalHeader title="Delivery Logistics Details" onClose={onClose} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView className="flex-1 px-4">
          <Formik
            innerRef={formikRef}
            initialValues={formInitialValues}
            validationSchema={buildDeliveryValidationSchema()}
            onSubmit={(values, { resetForm }) => {
              onSubmit(values, resetForm);
            }}
          >
            {({ values, handleChange, errors, touched, setFieldValue }) => (
              <View>
                <Text className="text-gray-600 mb-4">
                  Enter delivery logistics details
                </Text>
                <View className="flex-row flex-wrap justify-between ">
                  {deliveryFields.map((field) => {
                    // hide fields based on delivery_type

                    if (
                      field.name === "transporter_name" &&
                      !["TRANSPORTER", "COURIER"].includes(values.delivery_type)
                    )
                      return null;

                    if (
                      field.name === "lr_number" &&
                      values.delivery_type !== "TRANSPORTER"
                    )
                      return null;

                    if (
                      field.name === "tracking_number" &&
                      values.delivery_type !== "COURIER"
                    )
                      return null;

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
                      <View
                        key={field.name}
                        className={
                          field.name === "delivery_notes" ? "w-full" : "w-[48%]"
                        }
                      >
                        <FormTextInput
                          key={field.name}
                          label={field.label}
                          value={values[field.name]}
                          onChangeText={handleChange(field.name)}
                          error={
                            touched[field.name] && errors[field.name]
                              ? String(errors[field.name])
                              : ""
                          }
                          keyboardType={field.keyboardType}
                          maxLength={field.maxLength}
                          inputType={field.inputType}
                          multiline={field.type === "textarea"}
                          numberOfLines={field.type === "textarea" ? 4 : 1}
                        />
                      </View>
                    );
                  })}
                </View>

                {apiErrorMessage ? (
                  <StatusBadge
                    message={apiErrorMessage}
                    type="error"
                    onClose={() => setApiErrorMessage("")}
                  />
                ) : null}
              </View>
            )}
          </Formik>
        </ScrollView>

        {/* Footer */}
        <View className="flex-row justify-end gap-3 px-4 py-3 bg-white border-t">
          <IconTextButton title="Cancel" onPress={onClose} />
          <IconTextButton
            title="Submit"
            loading={isLoading}
            bgColor="bg-purple-600"
            onPress={() => formikRef.current?.handleSubmit()}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
