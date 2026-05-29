import React, { useMemo, useState } from "react";
import { FlatList, TouchableOpacity, View } from "react-native";
import { Chip, HelperText, Surface, Text, TextInput } from "react-native-paper";

export interface LenderOption {
  lender_id: string;
  lender_name: string;
}

interface Props {
  label?: string;
  value: LenderOption[];
  options: LenderOption[];
  onChange: (items: LenderOption[]) => void;
  max?: number;
  placeholder?: string;
  disabled?: boolean;
}

const MultiSelectAutocompleteInput: React.FC<Props> = ({
  label,
  value = [],
  options = [],
  onChange,
  max = 5,
  placeholder = "Search lender",
  disabled = false,
}) => {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false); // 🔥 focus ka replacement

  /* ---------------- FILTER ---------------- */
  const filteredOptions = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return options.filter(
      (o) =>
        !value.some((v) => v.lender_id === o.lender_id) &&
        (keyword === "" || o.lender_name.toLowerCase().startsWith(keyword))
    );
  }, [options, value, search]);

  /* ---------------- HANDLERS ---------------- */
  const handleSelect = (item: LenderOption) => {
    if (disabled) return;
    if (value.length >= max) return;

    onChange([...value, item]);
    setSearch("");
    setOpen(false); // ✅ yahin close karo
  };

  const handleRemove = (id: string) => {
    if (disabled) return;
    onChange(value.filter((v) => v.lender_id !== id));
  };

  return (
    <View>
      {/* INPUT */}
      <TextInput
        mode="outlined"
        label={label}
        placeholder={placeholder}
        value={search}
        editable={!disabled}
        onChangeText={setSearch}
        onFocus={() => setOpen(true)}
        style={{
          height: 40,
          backgroundColor: disabled ? "#F3F4F6" : "#FFFFFF",
        }}
        contentStyle={{
          height: 40,
          paddingVertical: 6,
          fontSize: 14,
        }}
      />

      {/* DROPDOWN */}
      {open && filteredOptions.length > 0 && (
        <Surface
          elevation={3}
          style={{
            marginTop: 4,
            borderRadius: 6,
            maxHeight: 200,
            overflow: "hidden",
          }}
        >
          <FlatList
            keyboardShouldPersistTaps="handled"
            data={filteredOptions}
            keyExtractor={(item) => item.lender_id}
            renderItem={({ item }) => (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => handleSelect(item)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderBottomWidth: 1,
                  borderBottomColor: "#E5E7EB",
                  backgroundColor: "#FFFFFF",
                }}
              >
                <Text style={{ fontSize: 14 }}>{item.lender_name}</Text>
              </TouchableOpacity>
            )}
          />
        </Surface>
      )}

      {/* INFO */}
      {max && (
        <HelperText type="info">
          {value.length}/{max} selected
        </HelperText>
      )}

      {/* CHIPS */}
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          marginTop: 6,
        }}
      >
        {value.map((item) => (
          <Chip
            key={item.lender_id}
            onClose={() => handleRemove(item.lender_id)}
            style={{
              marginRight: 6,
              marginBottom: 6,
              backgroundColor: "#EEF2FF",
            }}
            textStyle={{
              color: "#4338CA",
              fontSize: 12,
            }}
          >
            {item.lender_name}
          </Chip>
        ))}
      </View>
    </View>
  );
};

export default MultiSelectAutocompleteInput;
