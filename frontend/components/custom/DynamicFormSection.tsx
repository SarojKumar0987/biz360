import Checkbox from "@/components/formsComponents/Checkbox";
import CustomDatePicker from "@/components/formsComponents/CustomDatePicker";
import FormImagePicker from "@/components/formsComponents/FormImagePicker";
import FormRadioGroup from "@/components/formsComponents/FormRadioGroup";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormStatusGroup from "@/components/formsComponents/FormStatusGroup";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import SwitchButton from "@/components/formsComponents/SwitchButton";
import React from "react";
import { Text, useWindowDimensions, View } from "react-native";
import MultiSelectAutocompleteInput from "../formsComponents/MultiSelectAutocompleteInput";
import MultiSelectInput from "../formsComponents/MultiSelectInput";
import SingleSearchInput from "../formsComponents/SingleSearchInput";
import KeyValueInput from "./KeyValueInput";
import MultiFileUploadInput from "./MultiFileUploadInput";

interface DynamicFormSectionProps {
  title?: string;
  fields: any[];
  values: any;
  setFieldValue: (field: string, value: any) => void;
  disabled?: boolean;
}

const DynamicFormSection = ({
  title,
  fields,
  values,
  setFieldValue,
  disabled = false,
}: DynamicFormSectionProps) => {
  const { width } = useWindowDimensions();

  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

  const getColumnWidth = () => {
    if (isMobile) return "w-full";
    if (isTablet) return "w-[48%]";
    return "w-[32%]";
  };

  const getNestedValue = (obj: any, path: string) => {
    return path.split(".").reduce((acc, key) => acc?.[key], obj);
  };

  const fullWidthFields = fields.filter(
    (f) => f.type === "multi-text" || f.type === "multi-autocomplete",
  );

  const columnFields = fields.filter(
    (f) => f.type !== "multi-text" && f.type !== "multi-autocomplete",
  );

  return (
    <View className="mb-6">
      {title && (
        <Text className="text-lg font-semibold text-gray-800 mb-4">
          {title}
        </Text>
      )}

      {/* ===== COLUMN GRID FIELDS ===== */}
      <View className="flex flex-row flex-wrap gap-4">
        {columnFields.map((field) => {
          const containerClass = getColumnWidth();

          switch (field.type) {
            case "text":
            case "number":
              return (
                <View key={field.name} className={containerClass}>
                  <FormTextInput
                    label={field.label}
                    placeholder={field.placeholder}
                    keyboardType={
                      field.type === "number" ? "number-pad" : "default"
                    }
                    value={getNestedValue(values, field.name)}
                    disabled={disabled}
                    onChangeText={(val) =>
                      !disabled && setFieldValue(field.name, val)
                    }
                  />
                </View>
              );

            case "textarea":
              return (
                <View key={field.name} className={containerClass}>
                  <FormTextInput
                    label={field.label}
                    placeholder={field.placeholder}
                    multiline
                    numberOfLines={6}
                    value={getNestedValue(values, field.name)}
                    disabled={disabled}
                    onChangeText={(val) =>
                      !disabled && setFieldValue(field.name, val)
                    }
                  />
                </View>
              );

            case "multi_file":
              return (
                <View key={field.name} className="w-full">
                  <MultiFileUploadInput
                    label={field.label}
                    value={getNestedValue(values, field.name) || []}
                    disabled={disabled}
                    onChange={(files) =>
                      !disabled && setFieldValue(field.name, files)
                    }
                  />
                </View>
              );

            case "key_value":
              return (
                <View key={field.name} className="w-full">
                  <KeyValueInput
                    label={field.label}
                    value={getNestedValue(values, field.name)}
                    disabled={disabled}
                    onChange={(val) =>
                      !disabled && setFieldValue(field.name, val)
                    }
                  />
                </View>
              );

            case "select":
              return (
                <View key={field.name} className={containerClass}>
                  <FormSelect
                    label={field.label}
                    selectedValue={getNestedValue(values, field.name)}
                    options={field.options}
                    disabled={disabled}
                    onValueChange={(val) =>
                      !disabled && setFieldValue(field.name, val)
                    }
                  />
                </View>
              );

            case "single_select":
              return (
                <View key={field.name} className={containerClass}>
                  <SingleSearchInput
                    label={field.label}
                    placeholder={field.placeholder}
                    required={field.required}
                    value={getNestedValue(values, field.name)}
                    options={field.options || []}
                    onChange={(val: any) =>
                      !disabled && setFieldValue(field.name, val)
                    }
                    error={field.error}
                  />
                </View>
              );

            case "image":
              return (
                <View key={field.name} className={containerClass}>
                  <FormImagePicker
                    label={field.label}
                    value={getNestedValue(values, field.name)}
                    containerHeight={isMobile ? 149 : 135}
                    disabled={disabled}
                    onChange={(val) =>
                      !disabled && setFieldValue(field.name, val)
                    }
                  />
                </View>
              );

            case "date":
              return (
                <View key={field.name} className={containerClass}>
                  <CustomDatePicker
                    label={field.label}
                    value={getNestedValue(values, field.name)}
                    disablePastDates
                    disabled={disabled}
                    onChange={(val) =>
                      !disabled && setFieldValue(field.name, val)
                    }
                  />
                </View>
              );

            case "status":
              return (
                <View key={field.name} className={containerClass}>
                  <FormStatusGroup
                    label={field.label}
                    options={field.options}
                    selectedValue={getNestedValue(values, field.name)}
                    onValueChange={(val) =>
                      !disabled && setFieldValue(field.name, val)
                    }
                  />
                </View>
              );

            case "radio":
              return (
                <View key={field.name} className={containerClass}>
                  <FormRadioGroup
                    label={field.label}
                    options={field.options}
                    selectedValue={getNestedValue(values, field.name)}
                    onValueChange={(val) =>
                      !disabled && setFieldValue(field.name, val)
                    }
                  />
                </View>
              );

            case "switch":
              return (
                <View key={field.name} className={containerClass}>
                  <SwitchButton
                    label={field.label}
                    value={getNestedValue(values, field.name)}
                    onValueChange={(val) =>
                      !disabled && setFieldValue(field.name, val)
                    }
                  />
                </View>
              );

            case "checkbox":
              return (
                <View key={field.name} className={containerClass}>
                  <Checkbox
                    label={field.label}
                    checked={getNestedValue(values, field.name)}
                    disabled={disabled}
                    onChange={(val) =>
                      !disabled && setFieldValue(field.name, val)
                    }
                  />
                </View>
              );

            default:
              return null;
          }
        })}
      </View>

      {/* ===== FULL WIDTH FIELDS ===== */}
      {fullWidthFields.length > 0 && (
        <View className="mt-4">
          {fullWidthFields.map((field) => {
            switch (field.type) {
              case "multi-text":
                return (
                  <View key={field.name} className="w-full">
                    <MultiSelectInput
                      label={field.label}
                      placeholder={field.placeholder}
                      max={field.max}
                      value={getNestedValue(values, field.name) || []}
                      disabled={disabled}
                      onChange={(items) =>
                        !disabled && setFieldValue(field.name, items)
                      }
                    />
                  </View>
                );

              case "multi-autocomplete":
                return (
                  <View key={field.name} className="w-full">
                    <MultiSelectAutocompleteInput
                      label={field.label}
                      value={getNestedValue(values, field.name) || []}
                      options={field.options || []}
                      max={field.max}
                      disabled={disabled}
                      onChange={(items) =>
                        !disabled && setFieldValue(field.name, items)
                      }
                    />
                  </View>
                );

              default:
                return null;
            }
          })}
        </View>
      )}
    </View>
  );
};

export default DynamicFormSection;
