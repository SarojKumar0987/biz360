import FormImagePicker from "@/components/formsComponents/FormImagePicker";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import React from "react";
import { Text, View } from "react-native";
import ResponsiveField from "../ResponsiveField";

const InvoicingIdentitySection = ({
  fields = [],
  values,
  handleChange,
  setFieldValue,
  handleBlur,
  touched = {},
  errors = {},
}: any) => {
  return (
    <View className=" ">
      <Text className="text-xl font-semibold text-blue-900 mb-5">
        Invoicing Identity
      </Text>

      <View className="flex-row flex-wrap gap-2 ">
        {fields.map((field: any) => (
          <ResponsiveField key={field.name}>
            {["text", "number", "email", "textarea"].includes(field.type) && (
              <FormTextInput
                label={field.label}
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
                label={field.label}
                value={values[field.name]}
                onChange={(file) => setFieldValue(field.name, file)}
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

export default InvoicingIdentitySection;
