import React, { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import FormTextInput from "../formsComponents/FormTextInput";

interface Item {
  label: string;
  value: string;
}

interface Props {
  label: string;
  value?: Record<string, any>;
  disabled?: boolean;
  onChange: (data: Record<string, any>) => void;
}

const KeyValueInput: React.FC<Props> = ({
  label,
  value,
  onChange,
  disabled,
}) => {
  const [fields, setFields] = useState<Item[]>([{ label: "", value: "" }]);

  // 👉 edit mode JSON → array
  useEffect(() => {
    if (value && Object.keys(value).length > 0) {
      const arr = Object.entries(value).map(([k, v]) => ({
        label: k,
        value: String(v),
      }));
      setFields(arr);
    }
  }, []);

  // 👉 array → JSON emit
  const emitJson = (updated: Item[]) => {
    const obj: Record<string, any> = {};

    updated.forEach((item) => {
      if (!item.label) return;

      let val: any = item.value;
      if (val === "true") val = true;
      else if (val === "false") val = false;
      else if (!isNaN(Number(val))) val = Number(val);

      obj[item.label] = val;
    });

    onChange(obj);
  };

  const updateField = (index: number, key: "label" | "value", val: string) => {
    const updated = [...fields];
    updated[index][key] = val;
    setFields(updated);
    emitJson(updated);
  };

  const addField = () => setFields([...fields, { label: "", value: "" }]);

  const removeField = (index: number) => {
    const updated = fields.filter((_, i) => i !== index);
    setFields(updated);
    emitJson(updated);
  };

  return (
    <View>
      <Text className="text-base font-semibold mb-3">{label}</Text>

      {fields.map((item, index) => (
        <View key={index} className="flex-row items-end gap-2 mb-3">
          {/* LABEL INPUT */}
          <View className="flex-1">
            <FormTextInput
              label="Label"
              placeholder="Enter key"
              value={item.label}
              disabled={disabled}
              onChangeText={(val) => updateField(index, "label", val)}
            />
          </View>

          {/* VALUE INPUT */}
          <View className="flex-1">
            <FormTextInput
              label="Value"
              placeholder="Enter value"
              value={item.value}
              disabled={disabled}
              onChangeText={(val) => updateField(index, "value", val)}
            />
          </View>

          {/* REMOVE BUTTON */}
          {fields.length > 1 && (
            <TouchableOpacity
              onPress={() => removeField(index)}
              className="mb-3"
            >
              <Text className="text-red-500 text-xl">✕</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      <TouchableOpacity
        disabled={disabled}
        onPress={addField}
        className="border rounded-full px-4 py-2 self-start mt-1"
      >
        <Text className="text-red-500 font-semibold">+ Add more</Text>
      </TouchableOpacity>
    </View>
  );
};

export default KeyValueInput;
