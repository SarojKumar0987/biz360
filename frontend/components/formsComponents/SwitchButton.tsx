import React from "react";
import { View, Text, Switch, StyleSheet, Platform } from "react-native";

interface SwitchButtonProps {
  label?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  trueLabel?: string;
  falseLabel?: string;
}

const SwitchButton: React.FC<SwitchButtonProps> = ({
  label,
  value,
  onValueChange,
  trueLabel = "Active",
  falseLabel = "Inactive",
}) => {
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}

      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{
          false: "#D1D5DB", // gray when off
          true: "#60A5FA",  // blue when on
        }}
        thumbColor={value ? "#3B82F6" : "#F4F4F5"} // blue thumb when on
        ios_backgroundColor="#D1D5DB"
      />

      <Text style={[styles.status, { color: value ? "#3B82F6" : "#6B7280" }]}>
        {value ? trueLabel : falseLabel}
      </Text>
    </View>
  );
};

export default SwitchButton;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  label: {
    fontSize: 16,
    color: "#374151",
    fontWeight: "500",
  },
  status: {
    fontSize: 14,
    fontWeight: "500",
  },
});
