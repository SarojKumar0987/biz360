import React, { useState } from "react";
import { View } from "react-native";
import { Chip, HelperText, TextInput } from "react-native-paper";

interface MultiSelectInputProps {
  label?: string;
  placeholder?: string;
  required?: boolean;
  value?: string[];
  onChange?: (items: string[]) => void;
  max?: number;
  disabled?: boolean;
}

const MultiSelectInput: React.FC<MultiSelectInputProps> = ({
  label,
  placeholder = "Type and press Enter",
  required = false,
  value = [],
  onChange,
  max = 10,
  disabled = false,
}) => {
  const [input, setInput] = useState("");

  const handleAdd = () => {
    const trimmed = input.trim();
    if (!trimmed || value.includes(trimmed) || value.length >= max) return;

    onChange?.([...value, trimmed]);
    setInput("");
  };

  const handleRemove = (item: string) => {
    onChange?.(value.filter((i) => i !== item));
  };

  return (
    <View>
      {/* Input */}
      <TextInput
        mode="outlined"
        label={label ? `${label}${required ? " *" : ""}` : undefined}
        placeholder={placeholder}
        value={input}
        editable={!disabled}
        onChangeText={setInput}
        onSubmitEditing={handleAdd}
        right={
          <TextInput.Icon
            icon="plus-circle"
            disabled={!input.trim() || value.length >= max}
            onPress={handleAdd}
          />
        }
        style={{
          height: 40,
          backgroundColor: disabled ? "#F3F4F6" : "#FFFFFF",
          fontSize: 14,
        }}
        contentStyle={{
          height: 40,
          paddingVertical: 6,
          fontSize: 14,
        }}
      />

      {/* Max helper */}
      {max && (
        <HelperText type="info">
          {value.length}/{max} items added
        </HelperText>
      )}

      {/* Chips */}
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          marginTop: 8,
          gap: 8,
        }}
      >
        {value.map((item, index) => (
          <Chip
            key={`${item}-${index}`}
            mode="outlined"
            onClose={() => handleRemove(item)}
            style={{ backgroundColor: "#EEF2FF" }}
            textStyle={{ color: "#4338CA", fontSize: 12 }}
          >
            {item}
          </Chip>
        ))}
      </View>
    </View>
  );
};

export default MultiSelectInput;
