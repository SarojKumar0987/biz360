import CustomDatePicker from "@/components/formsComponents/CustomDatePicker";
import FormRadioGroup from "@/components/formsComponents/FormRadioGroup";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import SingleSearchInput from "@/components/formsComponents/SingleSearchInput";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { TouchableOpacity, useWindowDimensions, View } from "react-native";

export type FilterType =
  | "search"
  | "select"
  | "dateRange"
  | "toggle"
  | "single_select";

export type FilterOption = {
  key: string;
  label: string;
  type: FilterType;
  placeholder?: string;
  options?: { label: string; value: any }[];
};

type Props = {
  isMoreFilter: boolean;
  filters: FilterOption[];
  values: Record<string, any>;
  onChange: (key: string, value: any) => void;
};

export default function FilterBar({
  isMoreFilter,
  filters,
  values,
  onChange,
}: Props) {
  const { width } = useWindowDimensions();

  const isMobile = width < 768;

  const primaryFilters = filters.slice(0, 5);
  const extraFilters = filters.slice(5);

  return (
    <View className="bg-white rounded-xl p-3 shadow-sm">
      {/* PRIMARY */}
      <View className="flex-row flex-wrap gap-3">
        {primaryFilters.map((filter, index) =>
          renderFilter(filter, index, primaryFilters.length),
        )}
      </View>

      {/* EXTRA */}
      {isMoreFilter && (
        <View className="flex-row flex-wrap justify-between mt-3">
          {extraFilters.map((filter, index) =>
            renderFilter(filter, index, extraFilters.length),
          )}
        </View>
      )}
    </View>
  );

  /* ================= RENDER FILTER ================= */

  function renderFilter(filter: FilterOption, index: number, total: number) {
    const filterValue = values[filter.key];

    const isLastOdd = isMobile && total % 2 === 1 && index === total - 1;

    const widthStyle = isMobile ? (isLastOdd ? "100%" : "48%") : "18%";

    const hasValue =
      filterValue &&
      (typeof filterValue === "string"
        ? filterValue.length > 0
        : filterValue?.from || filterValue === true);

    return (
      <View
        key={filter.key}
        style={{
          width: widthStyle,
        }}
        className="relative"
      >
        {renderField(filter, filterValue)}

        {/* CLEAR BUTTON */}
        {hasValue && (
          <TouchableOpacity
            onPress={() => onChange(filter.key, undefined)}
            style={{
              position: "absolute",
              right: 12,
              top: "40%",
              transform: [{ translateY: -9 }],
              backgroundColor: "#fee2e2",
              borderRadius: 999,
              padding: 4,
            }}
          >
            <Ionicons name="close-circle" size={18} color="#ef4444" />
          </TouchableOpacity>
        )}
      </View>
    );
  }

  /* ================= FIELD ================= */

  function renderField(filter: FilterOption, filterValue: any) {
    switch (filter.type) {
      case "search":
        return (
          <FormTextInput
            marginBottom={0}
            label={filter.label}
            placeholder={filter.placeholder || ""}
            value={filterValue || ""}
            onChangeText={(v) => onChange(filter.key, v)}
          />
        );

      case "select":
        return (
          <FormSelect
            marginBottom={0}
            label={filter.label}
            placeholder={filter.placeholder || "Select"}
            selectedValue={filterValue}
            onValueChange={(v) => onChange(filter.key, v)}
            options={filter.options || []}
          />
        );

      case "single_select":
        return (
          <SingleSearchInput
            label={filter.label}
            placeholder={filter.placeholder || "Select"}
            required={false}
            value={filterValue}
            options={filter.options || []}
            onChange={(val: any) => onChange(filter.key, val)}
          />
        );

      case "dateRange":
        return (
          <CustomDatePicker
            marginBottom={0}
            label={filter.label}
            value={filterValue?.from}
            onChange={(date) =>
              onChange(filter.key, {
                ...filterValue,
                from: date,
              })
            }
          />
        );

      case "toggle":
        return (
          <FormRadioGroup
            marginBottom={0}
            direction="row"
            selectedValue={filterValue}
            options={
              filter.options || [
                { label: "Yes", value: "yes" },
                { label: "No", value: "no" },
              ]
            }
            onValueChange={(v) => onChange(filter.key, v)}
          />
        );

      default:
        return null;
    }
  }
}
