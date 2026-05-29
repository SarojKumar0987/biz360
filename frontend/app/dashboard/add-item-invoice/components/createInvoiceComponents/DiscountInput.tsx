import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { HelperText, TextInput } from "react-native-paper";

interface Props {
  label?: string;
  value?: string;
  error?: string | any;
  baseAmount: number;
  type?: "Percentage" | "Amount";
  onChangeValue: (v: string) => void;
  onChangeType: (v: "Percentage" | "Amount") => void;
}

export default function DiscountInput({
  label = "Discount",
  value,
  error,
  baseAmount,
  type = "Percentage",
  onChangeValue,
  onChangeType,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.inputWrapper}>
        <TextInput
          mode="outlined"
          label={label}
          value={value}
          keyboardType="numeric"
          placeholder="Enter discount"
          error={!!error}
          onChangeText={(text) => {
            if (!/^\d*\.?\d{0,2}$/.test(text)) {
              return;
            }

            const num = parseFloat(text || "0");

            if (type === "Percentage") {
              if (num > 100) {
                onChangeValue("100");
                return;
              }
            }

            if (type === "Amount") {
              if (num > baseAmount) {
                onChangeValue(baseAmount.toFixed(2));
                return;
              }
            }

            onChangeValue(text);
          }}
          style={styles.input}
          contentStyle={styles.content}
        />

        {/* Toggle */}
        <View style={styles.toggleWrapper}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => onChangeType("Percentage")}
            style={[
              styles.btn,
              styles.leftBtn,
              type === "Percentage" && styles.activeBtn,
            ]}
          >
            <Text
              style={[styles.txt, type === "Percentage" && styles.activeTxt]}
            >
              %
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => onChangeType("Amount")}
            style={[
              styles.btn,
              styles.rightBtn,
              type === "Amount" && styles.activeBtn,
            ]}
          >
            <Text style={[styles.txt, type === "Amount" && styles.activeTxt]}>
              ₹
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <HelperText type="error" visible={!!error}>
        {error}
      </HelperText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: "100%" },

  inputWrapper: {
    position: "relative",
    justifyContent: "center",
  },

  input: {
    height: 40,
    backgroundColor: "#fff",

    fontSize: 14,
  },

  content: {
    height: 40,
    paddingVertical: 6,
    paddingRight: 150,
  },

  toggleWrapper: {
    position: "absolute",
    right: 6,
    top: "50%",
    transform: [{ translateY: -15 }],
    width: 150,
    height: 36,
    flexDirection: "row",
    overflow: "hidden",
    borderRadius: 6,
  },

  btn: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#E5E7EB",
  },

  leftBtn: {
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
  },

  rightBtn: {
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
  },

  activeBtn: {
    backgroundColor: "#7C3AED",
  },

  txt: {
    fontSize: 12,
    fontWeight: "600",
    color: "#111827",
  },

  activeTxt: {
    color: "#fff",
  },
});
