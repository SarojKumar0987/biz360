import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, View } from "react-native";
import FormTextInput from "./FormTextInput";

interface Props {
  label: string;
  values: string[];
  onChange: (val: string[]) => void;
}

const FormMultiTextInput = ({ label, values, onChange }: Props) => {
  const addField = () => onChange([...values, ""]);
  const removeField = (index: number) =>
    onChange(values.filter((_, i) => i !== index));

  const updateValue = (text: string, index: number) => {
    const copy = [...values];
    copy[index] = text;
    onChange(copy);
  };

  return (
    <View>
      {values.map((item, index) => (
        <View key={index} className="flex-row items-center gap-2 mb-2">
          <View className="flex-1">
            <FormTextInput
              label={`${label} ${index + 1}`}
              value={item}
              onChangeText={(v) => updateValue(v, index)}
            />
          </View>

          {values.length > 1 && (
            <Pressable onPress={() => removeField(index)}>
              <Feather name="trash-2" size={18} color="#ef4444" />
            </Pressable>
          )}
        </View>
      ))}

      <Pressable onPress={addField}>
        <View className="flex-row items-center gap-2 mt-2">
          <Feather name="plus-circle" size={18} color="#2563eb" />
          <Text className="text-blue-600 font-medium">Add Highlight</Text>
        </View>
      </Pressable>
    </View>
  );
};

export default FormMultiTextInput;
