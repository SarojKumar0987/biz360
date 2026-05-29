import React, { useState } from "react";
import { FlatList, TouchableOpacity, View } from "react-native";
import { HelperText, Text, TextInput } from "react-native-paper";

export type AutocompleteOption<T> = T & {
  label: string;
};

type Props<T> = {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  data: AutocompleteOption<T>[];
  onSelect: (item: AutocompleteOption<T>) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  touched?: boolean;
  required?: boolean;
};

function AutocompleteInput<T>({
  label,
  value,
  onChangeText,
  data = [],
  onSelect,
  placeholder,
  disabled = false,
  error,
  touched,
  required = false,
}: Props<T>) {
  const [isFocused, setIsFocused] = useState(false);

  const showList = value.trim().length > 0 && data.length > 0;
  const showError = Boolean(touched && error);

  return (
    <View style={{ marginBottom: 12, position: "relative", zIndex: 999 }}>
      {/* TextInput with smaller height */}
      <TextInput
        mode="outlined"
        label={label ? `${label}${required ? " *" : ""}` : placeholder}
        value={value}
        editable={!disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onChangeText={(text) => onChangeText(text)}
        error={showError}
        style={{
          backgroundColor: disabled ? "#F3F4F6" : "#FFFFFF",
          height: 38,
        }}
        contentStyle={{
          height: 38,
          paddingVertical: 0,
          fontSize: 14,
        }}
      />

      {/* Suggestions List */}
      {showList && (
        <View
          style={{
            position: "absolute",
            top: 42,
            left: 0,
            right: 0,
            borderWidth: 1,
            borderColor: "#d1d5db",
            borderRadius: 6,
            backgroundColor: "#fff",
            maxHeight: 200,
            zIndex: 1000,
          }}
        >
          <FlatList
            keyboardShouldPersistTaps="handled"
            data={data}
            keyExtractor={(_, index) => index.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => onSelect(item)}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: "#f3f3f3",
                }}
              >
                <Text style={{ fontSize: 14 }}>{item.label}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {/* Error */}
      {showError && <HelperText type="error">{error}</HelperText>}
    </View>
  );
}

export default AutocompleteInput;
