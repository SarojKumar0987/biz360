import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Keyboard,
} from "react-native";
import { HelperText, TextInput, Portal } from "react-native-paper";

interface Option {
  label: string;
  value: string;
}

interface Props {
  label?: string;
  placeholder?: string;
  required?: boolean;
  value?: string;
  options: Option[];
  onChange?: (value: string) => void;
  disabled?: boolean;
  error?: any;
}

const ITEM_HEIGHT = 44;
const MAX_DROPDOWN_HEIGHT = 200;

const SingleSearchInput: React.FC<Props> = ({
  label,
  placeholder = "Type to search",
  required = false,
  value,
  options,
  onChange,
  disabled = false,
  error,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [position, setPosition] = useState<any>(null);
  const [dropUp, setDropUp] = useState(false);

  const inputRef = useRef<any>(null);

  const selectedLabel = options.find((o) => o.value === value)?.label;

  // Sync selected value when dropdown closes
  useEffect(() => {
    if (!open) {
      setSearch(selectedLabel || "");
    }
  }, [selectedLabel, open]);

  const filteredOptions = useMemo(() => {
    if (!search) return options;
    return options.filter((o) =>
      o.label.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, options]);

  // Dynamic dropdown height
  const calculatedHeight = Math.min(
    filteredOptions.length * ITEM_HEIGHT,
    MAX_DROPDOWN_HEIGHT
  );

  const openDropdown = () => {
    if (disabled || open) return;

    inputRef.current?.measureInWindow(
      (x: number, y: number, width: number, height: number) => {
        const screenHeight = Dimensions.get("window").height;
        const spaceBelow = screenHeight - (y + height);

        const shouldDropUp = spaceBelow < calculatedHeight + 10;

        setDropUp(shouldDropUp);
        setPosition({ x, y, width, height });
        setOpen(true);
      }
    );
  };

  const closeDropdown = () => {
    setOpen(false);
  };

  return (
    <View>
      {/* Main Input */}
      <View ref={inputRef}>
        <TextInput
          mode="outlined"
          label={label ? `${label}${required ? " *" : ""}` : undefined}
          placeholder={placeholder}
          value={search}
          editable={!disabled}
          error={!!error}
          onFocus={openDropdown}
          onChangeText={(text) => {
            setSearch(text);
            if (!open) openDropdown();
          }}
          blurOnSubmit={false}
          right={
            <TextInput.Icon
              icon="chevron-down"
              onPress={openDropdown}
            />
          }
          style={{
            height: 40,
            backgroundColor: disabled ? "#F3F4F6" : "#FFFFFF",
          }}
          contentStyle={{
            height: 40,
            fontSize: 14,
            paddingVertical: 6,
          }}
        />
      </View>

      {/* Dropdown using Portal */}
      <Portal>
        {open && position && (
          <>
            {/* Overlay */}
            <TouchableOpacity
              activeOpacity={1}
              onPress={closeDropdown}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
            />

            {/* Dropdown */}
            <View
              style={{
                position: "absolute",
                top: dropUp
                  ? position.y - calculatedHeight - 6
                  : position.y + position.height + 6,
                left: position.x,
                width: position.width,
                height: calculatedHeight,
                backgroundColor: "#fff",
                borderRadius: 8,
                borderWidth: 1,
                borderColor: "#d1d5db",
                elevation: 100,
                zIndex: 99999,
              }}
            >
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={true}
              >
                {filteredOptions.length === 0 && (
                  <Text style={{ padding: 12, color: "#6b7280" }}>
                    No result found
                  </Text>
                )}

                {filteredOptions.map((item) => (
                  <TouchableOpacity
                    key={item.value}
                    onPress={() => {
                      onChange?.(item.value);
                      setSearch(item.label);
                      closeDropdown();
                      Keyboard.dismiss();
                    }}
                    style={{
                      height: ITEM_HEIGHT,
                      justifyContent: "center",
                      paddingHorizontal: 12,
                      borderBottomWidth: 1,
                      borderColor: "#f3f4f6",
                    }}
                  >
                    <Text>{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </>
        )}
      </Portal>

      {!!error && <HelperText type="error">{error}</HelperText>}
    </View>
  );
};

export default SingleSearchInput;
