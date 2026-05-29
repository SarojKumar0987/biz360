import React, { useMemo, useRef, useState } from "react";
import {
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { HelperText, TextInput } from "react-native-paper";

interface Option {
  label: string;
  value: string;
}

interface Props {
  label?: string;
  value?: string;
  options: Option[];
  placeholder?: string;
  error?: string | any;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
}

const SearchableFormSelect: React.FC<Props> = ({
  label,
  value,
  options,
  placeholder,
  error,
  onChange,
  required = false,
  disabled = false,
  readonly = false,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [position, setPosition] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const selectRef = useRef<any>(null);

  const filteredOptions = useMemo(() => {
    if (!search) return options;
    return options.filter((o) =>
      o.label.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, options]);

  const selectedLabel = options.find((o) => o.value === value)?.label;

  const openDropdown = () => {
    if (disabled || readonly) return;

    selectRef.current?.measureInWindow(
      (x: number, y: number, width: number, height: number) => {
        setPosition({ x, y, width, height });
        setOpen(true);
      }
    );
  };

  return (
    <View >
      {/* Fake TextInput (to match FormTextInput UI) */}
      <TouchableOpacity
        ref={selectRef}
        activeOpacity={0.8}
        onPress={openDropdown}
      >
        <View pointerEvents="none">
          <TextInput
            mode="outlined"
            label={label ? `${label}${required ? " *" : ""}` : undefined}
            value={selectedLabel || ""}
            placeholder={placeholder}
            editable={false}
            error={!!error}
            style={{
              height: 40,
                fontSize: 14, 
              backgroundColor: disabled || readonly ? "#F3F4F6" : "#FFFFFF",
            }}
            
          contentStyle={{
            height: 40,
            fontSize: 14,       
            paddingVertical: 6,
          }}
            right={
              <TextInput.Icon icon="chevron-down" />
            }
          />
        </View>
      </TouchableOpacity>

      {/* Dropdown Modal */}
      <Modal transparent visible={open} animationType="fade">
        <TouchableOpacity
          style={{ flex: 1 }}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        />

        {position && (
          <View
            style={{
              position: "absolute",
              top: position.y + position.height + 6,
              left: position.x,
              width: position.width,
              backgroundColor: "#fff",
              borderRadius: 8,
              borderWidth: 1,
              borderColor: "#d1d5db",
              maxHeight: 260,
              elevation: 30,
              shadowColor: "#000",
              shadowOpacity: 0.12,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
            }}
          >
            <TextInput
              autoFocus
              mode="outlined"
              placeholder="Type to search..."
              value={search}
              onChangeText={setSearch}
              // style={{ margin: 8 }}
               style={{
              height: 40,
              margin: 8 ,
              backgroundColor: disabled || readonly ? "#F3F4F6" : "#FFFFFF",
            }}
            
          contentStyle={{
            height: 40,
            fontSize: 14,       
            paddingVertical: 6,
          }}
              
            />

            <ScrollView keyboardShouldPersistTaps="handled">
              {filteredOptions.length === 0 && (
                <Text style={{ padding: 10, color: "#6b7280" }}>
                  No result found
                </Text>
              )}

              {filteredOptions.map((item) => (
                <TouchableOpacity
                  key={item.value}
                  onPress={() => {
                    onChange(item.value);
                    setSearch("");
                    setOpen(false);
                  }}
                  style={{
                    padding: 10,
                    borderBottomWidth: 1,
                    borderColor: "#f3f4f6",
                  }}
                >
                  <Text>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </Modal>

      {/* Error Text – same as FormTextInput */}
      <HelperText type="error" visible={!!error}>
        {error}
      </HelperText>
    </View>
  );
};

export default SearchableFormSelect;
