import { Formik, FormikProps } from "formik";
import React, { useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";

import IconTextButton from "@/components/custom/IconTextButton";
import FormImagePicker from "@/components/formsComponents/FormImagePicker";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import { BASE_URL } from "@/utility/siteConfig";
import ModalHeader from "../../sales-invoices/components/modal/ModalHeader";
import {
  buildIndustryValidationSchema,
  industryFields,
  industryInitialValues,
} from "../services/industryFields";

export default function IndustryForm({
  onSubmit,
  onClose,
  apiErrorMessage,
  setApiErrorMessage,
  isLoading,
  industryData,
}: any) {
  const formikRef = useRef<FormikProps<any>>(null);

  const getInitialValues = (data: any) => {
    return {
      ...industryInitialValues,

      industry_name: data?.industry_name || "",
      description: data?.description || "",
      icon: data?.icon
        ? `${BASE_URL.replace("api", "storage")}/${data?.icon}`
        : "",
      banner_image: data?.banner_image
        ? `${BASE_URL.replace("api", "storage")}/${data?.banner_image}`
        : "",
      is_active: data?.is_active !== undefined ? data?.is_active : true,

      sort_order: data?.sort_order?.toString() || "",
    };
  };

  const formInitialValues = getInitialValues(industryData);

  return (
    <View style={{ flex: 1 }}>
      <ModalHeader title="Industry Management" onClose={onClose} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView className="flex-1 px-4">
          <Formik
            innerRef={formikRef}
            initialValues={formInitialValues}
            validationSchema={buildIndustryValidationSchema()}
            enableReinitialize
            onSubmit={(values, { resetForm }) => {
              onSubmit(values, resetForm);
            }}
          >
            {({ values, handleChange, errors, touched, setFieldValue }) => (
              <View>
                <Text className="text-gray-600 mb-4">
                  Enter industry details
                </Text>

                <View className="flex-row flex-wrap justify-between">
                  {industryFields.map((field) => {
                    if (field.type === "select") {
                      return (
                        <View key={field.name} className="w-[48%]">
                          <FormSelect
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
                    if (field.type === "file") {
                      return (
                        <View key={field.name} className="w-[48%]">
                          <FormImagePicker
                            label={field.label}
                            value={values[field.name]}
                            onChange={(file) => setFieldValue(field.name, file)}
                            error={
                              touched[field.name] && errors[field.name]
                                ? errors[field.name]
                                : ""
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
                          label={field.label}
                          value={String(values[field.name] ?? "")}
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
