import React from "react";
import {
  View,
  Text,
} from "react-native";
import { ArrowRight } from "lucide-react-native";
import FormSelect from "../formsComponents/FormSelect";
import MultiSelectInput from "../formsComponents/MultiSelectInput";

interface AddBusinessPreferenceProps {}

const AddBusinessPreference = ({}: AddBusinessPreferenceProps) => {
  const [categories, setCategories] = React.useState<string[]>([]);
  return (
    <View className="w-full">
      {/* --------------------------- HEADER --------------------------- */}
      <Text className="text-2xl font-bold text-gray-900 mt-2">
        Business Preferences
      </Text>

      <Text className="text-gray-500 mt-1 mb-5 text-sm leading-5">
        Now proceed to update your business preferences to activate customized
        features available to boost your business.
      </Text>

      {/* --------------------------- Select Industry --------------------------- */}
      <FormSelect
        label="Select Industry"
        selectedValue={""}
        options={["FMCG", "Food Processing"].map((ind) => ({
          label: ind,
          value: ind,
        }))}
        // onValueChange={(v) => setFieldValue(field.name, v)}
      />
      {/* --------------------------- Product Categories --------------------------- */}

      <MultiSelectInput
        label="Select Product Categories"
        value={categories}
        onChange={setCategories}
      />

      <FormSelect
        label="On-Boarded As"
        selectedValue={""}
        options={["Seller", "Buyer", "Both"].map((ind) => ({
          label: ind,
          value: ind,
        }))}
        // onValueChange={(v) => setFieldValue(field.name, v)}
      />
    </View>
  );
};

export default AddBusinessPreference;
