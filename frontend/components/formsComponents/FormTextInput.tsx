import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import { TouchableOpacity, View } from "react-native";
import { HelperText, TextInput } from "react-native-paper";
import CustomInfoTooltip from "../custom/CustomTooltipInfo";

interface FormTextInputProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  onBlur?: any;
  keyboardType?: any;
  secureTextEntry?: boolean;
  error?: string | any;
  maxLength?: number;
  multiline?: boolean;
  numberOfLines?: number;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  inputType?: "integer" | "numeric" | "alpha" | "alphanumeric" | "custom";
  customRegex?: RegExp;
  infoTooltip?: string[];
  marginBottom?: number;
  returnKeyType?: "done" | "go" | "next" | "search" | "send";
  onSubmitEditing?: () => void;
}

const FormTextInput: React.FC<FormTextInputProps> = ({
  label,
  placeholder,
  value,
  onChangeText,
  onBlur,
  keyboardType = "default",
  secureTextEntry = false,
  error,
  maxLength,
  multiline = false,
  numberOfLines = 4,
  required = false,
  disabled = false,
  readonly = false,
  inputType,
  customRegex,
  infoTooltip,
  marginBottom = 0,
  returnKeyType = "done",
  onSubmitEditing,
}) => {
  const infoRef = useRef<any>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const filterInput = (text: string) => {
    if (!inputType) return text;

    switch (inputType) {
      case "integer":
        return text.replace(/[^0-9]/g, "");

      case "numeric":
        if (/^\d*\.?\d{0,2}$/.test(text)) {
          return text;
        }
        return value || "";

      case "alpha":
        // alphabets + space allowed
        return text.replace(/[^A-Za-z ]/g, "");

      case "alphanumeric":
        // alphabets + numbers + space allowed
        return text.replace(/[^A-Za-z0-9 ]/g, "");

      case "custom":
        return customRegex ? text.replace(customRegex, "") : text;

      default:
        return text;
    }
  };

  return (
    <View style={{ marginBottom: marginBottom }}>
      <View style={{ position: "relative" }}>
        <TextInput
          mode="outlined"
          label={label ? `${label}${required ? " *" : ""}` : undefined}
          value={value}
          placeholder={placeholder}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry && !showPassword}
          maxLength={maxLength}
          multiline={multiline}
          numberOfLines={multiline ? numberOfLines : 1}
          editable={!disabled && !readonly}
          error={!!error}
          onChangeText={(text: any) => {
            if (disabled || readonly) return;
            const filtered = filterInput(text);
            onChangeText && onChangeText(filtered);
          }}
          onBlur={onBlur}
          style={{
            height: multiline ? undefined : 40,
            backgroundColor: disabled || readonly ? "#F3F4F6" : "#FFFFFF",
            fontSize: 14,
          }}
          contentStyle={{
            paddingRight: 56, // reserve space for icons
            fontSize: 14,
          }}
          right={null}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
        />
        {/* RIGHT ICONS */}
        <View
          style={{
            position: "absolute",
            right: 12,
            top: multiline ? 16 : 18,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          {infoTooltip && (
            <TouchableOpacity
              onPress={(event) => {
                const { pageX, pageY } = event.nativeEvent;
                setTooltipPos({ x: pageX, y: pageY });
                setShowTooltip(true);
              }}
              style={{ marginRight: 12 }}
            >
              <MaterialCommunityIcons
                name="information-outline"
                size={18}
                color="#6B7280"
              />
            </TouchableOpacity>
          )}

          {secureTextEntry && (
            <TouchableOpacity
              onPress={() =>
                !disabled && !readonly && setShowPassword(!showPassword)
              }
            >
              <MaterialCommunityIcons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#6B7280"
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Tooltip */}
      {infoTooltip && (
        <CustomInfoTooltip
          visible={showTooltip}
          onClose={() => setShowTooltip(false)}
          items={infoTooltip}
          title="Info"
          anchor={tooltipPos}
        />
      )}

      {/* Error Message */}
      <HelperText type="error" visible={!!error}>
        {error}
      </HelperText>
    </View>
  );
};

export default FormTextInput;
