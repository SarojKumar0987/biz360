import { Formik } from "formik";
import React, { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import CustomDatePicker from "@/components/formsComponents/CustomDatePicker";
import FormRadioGroup from "@/components/formsComponents/FormRadioGroup";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormStatusGroup from "@/components/formsComponents/FormStatusGroup";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import SwitchButton from "@/components/formsComponents/SwitchButton";
import FormImagePicker from "../formsComponents/FormImagePicker";
import MultiSelectInput from "../formsComponents/MultiSelectInput";
import CustomButton from "./CustomButton";

export type Field = {
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  accept?: string;
  type:
    | "text"
    | "email"
    | "password"
    | "number"
    | "textarea"
    | "select"
    | "date"
    | "file"
    | "radio"
    | "status"
    | "multiSelect"
    | "switch";
  options?: { label: string; value: any }[];
};

interface CustomCrudPageProps {
  pageName: string;
  fields: Field[];
  id?: string | null;
  data?: any;
  loading?: boolean;
  initialValues: (data?: any) => any;
  validationSchema: any;
  onSubmit: (values: any, id?: string | null) => Promise<any>;
  onDelete?: (id: string) => Promise<any>;
  onBack?: () => void;
}

const CustomCrudPage: React.FC<CustomCrudPageProps> = ({
  pageName,
  fields,
  id,
  data,
  loading,
  initialValues,
  validationSchema,
  onSubmit,
  onDelete,
  onBack,
}) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const [categories, setCategories] = useState<string[]>([]);

  return (
    <ScrollView className="flex-1 bg-gray-100 p-5">
      {/* HEADER */}
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-2xl font-semibold text-gray-900">
          {id ? `Edit ${pageName}` : `Add ${pageName}`}
        </Text>

        {onBack && (
          <CustomButton
            title="Back to List"
            iconName="arrow-back"
            gradient
            onPress={onBack}
          />
        )}
      </View>

      <View className="bg-white p-5 rounded-xl shadow-sm">
        {loading ? (
          <ActivityIndicator size="large" color="#3f5ed4" />
        ) : (
          <Formik
            enableReinitialize
            initialValues={initialValues(data)}
            validationSchema={validationSchema}
            onSubmit={(values) => onSubmit(values, id)}
          >
            {({
              handleSubmit,
              handleBlur,
              handleChange,
              values,
              errors,
              touched,
              setFieldValue,
            }) => (
              <>
                <View className="w-full flex-row flex-wrap gap-4">
                  {fields.map((field, index) => (
                    <View key={index} className="w-full md:w-[48%]">
                      {renderField(field, {
                        categories,
                        setCategories,
                        values,
                        errors,
                        touched,
                        handleChange,
                        handleBlur,
                        setFieldValue,
                      })}
                    </View>
                  ))}
                </View>

                <View className="flex-row justify-end gap-3 mt-6">
                  {id && onDelete && (
                    <CustomButton
                      title="Delete"
                      iconName="trash"
                      gradient={false}
                      color="#dc2626"
                      onPress={() => onDelete(id)}
                    />
                  )}

                  <CustomButton
                    title={id ? "Update" : "Save"}
                    iconName="save"
                    gradient
                    onPress={handleSubmit as any}
                  />
                </View>
              </>
            )}
          </Formik>
        )}
      </View>
    </ScrollView>
  );
};

export default CustomCrudPage;

const renderField = (
  field: Field,
  {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    setFieldValue,
    setCategories,
    categories,
  }: any
) => {
  switch (field.type) {
    case "text":
    case "email":
    case "password":
    case "number":
    case "textarea":
      return (
        <FormTextInput
          label={field.label}
          placeholder={field.placeholder}
          value={values[field.name]}
          onChangeText={handleChange(field.name)}
          onBlur={handleBlur(field.name)}
          secureTextEntry={field.type === "password"}
          keyboardType={field.type === "number" ? "numeric" : "default"}
          multiline={field.type === "textarea"}
          error={touched[field.name] && errors[field.name]}
        />
      );

    case "select":
      return (
        <FormSelect
          label={field.label}
          selectedValue={values[field.name]}
          options={field.options || []}
          onValueChange={(v) => setFieldValue(field.name, v)}
        />
      );

    case "date":
      return (
        <CustomDatePicker
          label={field.label}
          value={values[field.name]}
          onChange={(d) => setFieldValue(field.name, d)}
        />
      );

    case "file":
      return (
        <FormImagePicker
          label={field.label}
          value={values[field.name]}
          onChange={(f) => setFieldValue(field.name, f)}
        />
      );

    case "radio":
      return (
        <FormRadioGroup
          label={field.label}
          selectedValue={values[field.name]}
          options={field.options || []}
          onValueChange={(v) => setFieldValue(field.name, v)}
        />
      );

    case "status":
      return (
        <FormStatusGroup
          label={field.label}
          selectedValue={values[field.name]}
          options={field.options || []}
          onValueChange={(v) => setFieldValue(field.name, v)}
        />
      );

    case "switch":
      return (
        <SwitchButton
          label={field.label}
          value={values[field.name]}
          onValueChange={(v) => setFieldValue(field.name, v)}
        />
      );

    case "multiSelect":
      return (
        <MultiSelectInput
          label="Select Product Categories (Multi Select)"
          value={categories}
          onChange={setCategories}
        />
      );

    default:
      return null;
  }
};
