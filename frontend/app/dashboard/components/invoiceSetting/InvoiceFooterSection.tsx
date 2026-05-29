import FormImagePicker from "@/components/formsComponents/FormImagePicker";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import React from "react";
import { Text, useWindowDimensions, View } from "react-native";
import ResponsiveField from "../ResponsiveField";

const InvoiceFooterSection = ({
  fields = [],
  values,
  handleChange,
  setFieldValue,
  handleBlur,
  touched = {},
  errors = {},
}: any) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  return (
    <View className=" mb-6">
      <Text className="text-xl font-semibold text-blue-900 mb-4">
        Invoice Footer Details
      </Text>

      <View className="flex-row flex-wrap justify-between">
        {fields.map((field: any) => (
          <ResponsiveField key={field.name}>
            {["text", "textarea"].includes(field.type) && (
              <FormTextInput
                numberOfLines={field.type === "textarea" ? 6 : 1}
                label={field.label}
                maxLength={field.maxLength}
                keyboardType={field.keyboardType}
                inputType={field.inputType}
                multiline={field.type === "textarea"}
                value={values[field.name]}
                onChangeText={handleChange(field.name)}
                onBlur={handleBlur(field.name)}
                error={
                  touched[field.name] && errors[field.name]
                    ? errors[field.name]
                    : ""
                }
              />
            )}

            {field.type === "select" && (
              <FormSelect
                label={field.label}
                options={field.options}
                selectedValue={values[field.name]}
                onValueChange={(val: any) => setFieldValue(field.name, val)}
                error={
                  touched[field.name] && errors[field.name]
                    ? errors[field.name]
                    : ""
                }
              />
            )}

            {field.type === "file" && (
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
            )}
          </ResponsiveField>
        ))}
      </View>
    </View>
  );
};

export default InvoiceFooterSection;
