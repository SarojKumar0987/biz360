import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import React from "react";
import { Text, View } from "react-native";
import ResponsiveField from "../ResponsiveField";

const InvoicingConfigurationSection = ({
  fields = [],
  values,
  handleChange,
  setFieldValue,
  handleBlur,
  touched = {},
  errors = {},
}: any) => {
  return (
    <View className="  ">
      <Text className="text-xl font-semibold text-blue-900 mb-4">
        Invoicing Configuration
      </Text>

      <View className="flex-row flex-wrap justify-between">
        {fields.map((field: any) => (
          <ResponsiveField key={field.name}>
            {["text", "number"].includes(field.type) && (
              <FormTextInput
                label={field.label}
                maxLength={field.maxLength}
                keyboardType={field.keyboardType}
                inputType={field.inputType}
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
          </ResponsiveField>
        ))}
      </View>
    </View>
  );
};

export default InvoicingConfigurationSection;
