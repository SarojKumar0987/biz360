import React, { useRef, useState } from "react";
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { HelperText, Portal, TextInput } from "react-native-paper";

interface FormSelectProps {
  label?: string;
  selectedValue?: string;
  onValueChange?: (value: string) => void;
  options: { label: string; value: string }[];
  error?: string | any;
  placeholder?: string;
  disabled?: boolean;
  marginBottom?: number;
}
const SCREEN_HEIGHT = Dimensions.get("window").height;
const DROPDOWN_MAX_HEIGHT = 200;

const FormSelect: React.FC<FormSelectProps> = ({
  label,
  selectedValue,
  onValueChange,
  options,
  error,
  placeholder = "Select option",
  disabled = false,
  marginBottom = 0,
}) => {
  const inputRef = useRef<View>(null);

  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<any>(null);
  const [openUpwards, setOpenUpwards] = useState(false);

  const selectedLabel =
    options.find((o: any) => o.value === selectedValue)?.label || "";

  const ITEM_HEIGHT = 40;

  const calculatedHeight = Math.min(
    options.length * ITEM_HEIGHT,
    DROPDOWN_MAX_HEIGHT,
  );

  const openDropdown = () => {
    if (disabled) return;

    inputRef.current?.measureInWindow((x, y, width, height) => {
      const spaceBelow = SCREEN_HEIGHT - (y + height);
      const spaceAbove = y;

      const shouldOpenUp =
        spaceBelow < calculatedHeight && spaceAbove > spaceBelow;

      setOpenUpwards(shouldOpenUp);

      setPosition({ x, y, width, height });
      setOpen(true);
    });
  };

  return (
    <View style={{ marginBottom }}>
      {/* INPUT */}
      <Pressable ref={inputRef} onPress={openDropdown}>
        <TextInput
          mode="outlined"
          label={label}
          value={selectedLabel}
          placeholder={placeholder}
          editable={false}
          error={!!error}
          right={<TextInput.Icon icon="chevron-down" onPress={openDropdown} />}
          pointerEvents="none"
          style={{
            height: 40,
            fontSize: 14,
            backgroundColor: disabled ? "#F3F4F6" : "#FFFFFF",
          }}
          contentStyle={{
            height: 40,
            fontSize: 14,
            paddingVertical: 6,
          }}
        />
      </Pressable>

      {/* DROPDOWN */}
      <Portal>
        {open && position && (
          <>
            {/* OUTSIDE CLICK */}
            <Pressable style={styles.overlay} onPress={() => setOpen(false)} />

            {/* OPTIONS */}
            <View
              style={[
                styles.dropdown,
                {
                  top: openUpwards
                    ? position.y - calculatedHeight - 4
                    : position.y + position.height + 4,
                  left: position.x,
                  width: position.width,
                  maxHeight: DROPDOWN_MAX_HEIGHT,
                },
              ]}
            >
              <ScrollView nestedScrollEnabled>
                {options.map((option: any) => {
                  const isSelected = option.value === selectedValue;

                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => {
                        onValueChange?.(option.value);
                        setOpen(false);
                      }}
                      style={[styles.item, isSelected && styles.selectedItem]}
                    >
                      <Text style={styles.itemText}>{option.label}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </>
        )}
      </Portal>

      {/* ERROR */}
      <HelperText type="error" visible={!!error}>
        {error}
      </HelperText>
    </View>
  );
};

export default FormSelect;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },

  dropdown: {
    position: "absolute",
    backgroundColor: "#fff",
    borderRadius: 8,
    zIndex: 9999,

    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  item: {
    paddingVertical: 10,
    paddingHorizontal: 12,
  },

  selectedItem: {
    backgroundColor: "#EEF4FF",
  },

  itemText: {
    fontSize: 14,
    color: "#000",
  },
});
