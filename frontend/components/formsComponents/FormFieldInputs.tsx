import React, { useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { HelperText, Portal, TextInput } from "react-native-paper";

interface FormFieldProps {
  type?: "text" | "select";
  label?: string;
  value?: string;
  onChangeText?: (value: string) => void;
  onValueChange?: (value: string) => void;
  options?: { label: string; value: string }[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  marginBottom?: number;

  showEditIcon?: boolean;
  onEditPress?: () => void;
}

const FormField: React.FC<FormFieldProps> = ({
  type = "text",
  label,
  value,
  onChangeText,
  onValueChange,
  options = [],
  placeholder = "Enter value",
  error,
  disabled = false,
  marginBottom = 0,
  showEditIcon = false,
  onEditPress,
}) => {
  const inputRef = useRef<View>(null);

  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<any>(null);

  const rotateAnim = useRef(new Animated.Value(0)).current;

  const selectedLabel = options.find((o) => o.value === value)?.label || "";

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const openDropdown = () => {
    if (disabled || type !== "select") return;

    inputRef.current?.measureInWindow((x, y, width, height) => {
      setPosition({ x, y, width, height });
      setOpen(true);

      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    });
  };

  const closeDropdown = () => {
    setOpen(false);

    Animated.timing(rotateAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const renderRightIcons = () => {
    if (type === "select") {
      return (
        <>
          {showEditIcon && (
            <TextInput.Icon icon="pencil" onPress={onEditPress} />
          )}
          <TextInput.Icon icon="chevron-down" />
        </>
      );
    }

    if (showEditIcon) {
      return <TextInput.Icon icon="pencil" onPress={onEditPress} />;
    }

    return null;
  };

  return (
    <View style={{ marginBottom }}>
      {/* TEXT INPUT */}
      {type === "text" && (
        <TextInput
          mode="flat"
          label={label}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          error={!!error}
          style={styles.input}
          underlineColor="#D1D5DB"
          activeUnderlineColor="#2563EB"
          disabled={disabled}
          right={
            <TextInput.Icon
              icon={() => (
                <Animated.View style={{ transform: [{ rotate }] }}>
                  <Text>⌄</Text>
                </Animated.View>
              )}
            />
          }
        />
      )}

      {/* SELECT INPUT */}
      {type === "select" && (
        <Pressable ref={inputRef} onPress={openDropdown} className="mt-2">
          <TextInput
            mode="flat"
            label={label}
            value={selectedLabel}
            placeholder={placeholder}
            editable={false}
            pointerEvents="none"
            error={!!error}
            style={styles.input}
            underlineColor="transparent"
            activeUnderlineColor="transparent"
            right={renderRightIcons()}
          />
        </Pressable>
      )}

      {/* DROPDOWN */}
      <Portal>
        {open && position && (
          <>
            <Pressable style={styles.overlay} onPress={closeDropdown} />

            <View
              style={[
                styles.dropdown,
                {
                  top: position.y + position.height,
                  left: position.x,
                  width: position.width,
                },
              ]}
            >
              {options.map((option) => (
                <Pressable
                  key={option.value}
                  style={styles.item}
                  onPress={() => {
                    onValueChange?.(option.value);
                    setOpen(false);
                  }}
                >
                  <Text style={styles.itemText}>{option.label}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </Portal>

      <HelperText type="error" visible={!!error}>
        {error}
      </HelperText>
    </View>
  );
};

export default FormField;

const styles = StyleSheet.create({
  input: {
    backgroundColor: "#e9eaec",
    fontSize: 13,
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
  },

  dropdown: {
    position: "absolute",
    backgroundColor: "#FFF",
    borderRadius: 6,
    elevation: 6,
  },

  item: {
    padding: 10,
  },

  itemText: {
    fontSize: 13,
  },
});
