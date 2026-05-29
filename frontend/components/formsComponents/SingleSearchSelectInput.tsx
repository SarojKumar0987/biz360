import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Dimensions,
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
  placeholder?: string;
  required?: boolean;
  value?: string;
  options: Option[];
  onChange?: (value: string) => void;
  disabled?: boolean;
  error?: any;
}

const DROPDOWN_HEIGHT = 200;

const SingleSearchSelectInput: React.FC<Props> = ({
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
  const [dropUp, setDropUp] = useState(false);

  const inputRef = useRef<View>(null);

  const selectedLabel = options.find((o: any) => o.value === value)?.label;

  useEffect(() => {
    setSearch(selectedLabel || "");
  }, [selectedLabel]);

  const filteredOptions = useMemo(() => {
    if (!search) return options;
    return options.filter((o: any) =>
      o.label.toLowerCase().includes(search.toLowerCase()),
    );
  }, [search, options]);

  const openDropdown = () => {
    inputRef.current?.measureInWindow((x, y, w, h) => {
      const screenHeight = Dimensions.get("window").height;
      const spaceBelow = screenHeight - (y + h);

      setDropUp(spaceBelow < DROPDOWN_HEIGHT);
      setOpen(true);
    });
  };

  return (
    <View>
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
          right={
            <TextInput.Icon
              icon="chevron-down"
              onPress={() => openDropdown()}
            />
          }
          style={{
            height: 40,
            backgroundColor: disabled ? "#F3F4F6" : "#FFFFFF",
          }}
        />
      </View>

      {open && (
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: dropUp ? undefined : 46,
            bottom: dropUp ? 46 : undefined,
            backgroundColor: "#fff",
            borderRadius: 8,
            borderWidth: 1,
            borderColor: "#d1d5db",
            maxHeight: DROPDOWN_HEIGHT,
            elevation: 20,
            zIndex: 999,
          }}
        >
          <ScrollView keyboardShouldPersistTaps="handled">
            {filteredOptions.map((item: any) => (
              <TouchableOpacity
                key={item.value}
                onPress={() => {
                  onChange?.(item.value);
                  setSearch(item.label);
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

      {!!error && <HelperText type="error">{error}</HelperText>}
    </View>
  );
};

export default SingleSearchSelectInput;
