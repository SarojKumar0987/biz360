import React from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { Check } from "lucide-react-native";

interface CheckboxProps {
  label?: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

const Checkbox: React.FC<CheckboxProps> = ({
  label,
  description,
  checked,
  onChange,
  disabled = false,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => !disabled && onChange(!checked)}
      style={styles.container}
      disabled={disabled}
    >
      {/* Checkbox box */}
      <View
        style={[
          styles.checkbox,
          {
            borderColor: disabled ? "#9CA3AF" : "#3B82F6",
            backgroundColor: checked ? "#3B82F6" : "#fff",
          },
        ]}
      >
        {checked && <Check size={16} color="#fff" strokeWidth={3} />}
      </View>

      {/* Label area */}
      <View style={styles.textContainer}>
        {label && (
          <Text
            style={[
              styles.label,
              { color: disabled ? "#9CA3AF" : "#6B7280" },
            ]}
          >
            {label}
          </Text>
        )}
        {description && (
          <Text
            style={[
              styles.description,
              { color: disabled ? "#9CA3AF" : "#9CA3AF" },
            ]}
          >
            {description}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

export default Checkbox;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start", // important: allows multi-line text wrapping
    gap: 10,
    flexWrap: "wrap",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  textContainer: {
    flex: 1, // ensures text wraps within parent width
  },
  label: {
    fontSize: 15,
    fontWeight: "500",
    flexWrap: "wrap",
  },
  description: {
    fontSize: 13,
    marginTop: 2,
  },
});
