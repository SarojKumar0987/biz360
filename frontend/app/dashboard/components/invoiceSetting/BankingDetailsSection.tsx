import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import React from "react";
import { Text, View } from "react-native";
import ResponsiveField from "../ResponsiveField";

const BankingDetailsSection = ({
  fields = [],
  values,
  handleChange,
  setFieldValue,
  handleBlur,
  touched = {},
  errors = {},
}: any) => {
  return (
    <View className="  mb-6" style={{ zIndex: -1 }}>
      <Text className="text-xl font-semibold text-blue-900 mb-4">
        Banking Details
      </Text>

      <View className="flex-row flex-wrap justify-between">
        {fields.map((field: any) => (
          <ResponsiveField key={field.name}>
            {field.type === "text" && (
              <FormTextInput
                disabled={field.required}
                label={field.label}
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

export default BankingDetailsSection;
