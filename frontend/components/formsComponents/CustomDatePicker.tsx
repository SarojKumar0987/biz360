import DateTimePicker from "@react-native-community/datetimepicker";
import { Calendar } from "lucide-react-native";
import React, { forwardRef, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Platform, Pressable, View } from "react-native";
import { HelperText, TextInput } from "react-native-paper";

interface CustomDatePickerProps {
  label?: string;
  placeholder?: string;
  value?: Date | null | any;
  onChange: (date: Date | null) => void;
  error?: string | any;
  required?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  marginBottom?: number;
  disablePastDates?: boolean; // disable back dates
  disableFutureDates?: boolean;
}

const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  label,
  placeholder = "Select date",
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  readonly = false,
  marginBottom = 0,
  disablePastDates = false,
  disableFutureDates = false,
}) => {
  const [showPicker, setShowPicker] = useState(false); // For mobile
  const [webOpen, setWebOpen] = useState(false); // For web
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  /* ================= MOBILE ================= */
  const handleMobileChange = (_: any, selectedDate?: Date) => {
    setShowPicker(false);
    if (selectedDate) onChange(selectedDate);
  };

  /* ================= WEB ================= */
  // const handleWebChange = (date: Date | null) => {
  //   onChange(date);
  //   setWebOpen(false); // close after selecting
  // };

  const handleWebChange = (date: Date | null) => {
    if (!date) {
      onChange(null);
      return;
    }

    const now = new Date();

    const finalDate = new Date(date);
    finalDate.setHours(
      now.getHours(),
      now.getMinutes(),
      now.getSeconds(),
      now.getMilliseconds(),
    );

    onChange(finalDate);
    setWebOpen(false);
  };

  /* ================= WEB CUSTOM INPUT ================= */
  const CustomInput = forwardRef<HTMLDivElement>((props, ref) => (
    <div
      ref={ref}
      onClick={() => setWebOpen(true)}
      style={{ display: "none" }} // hidden input
      {...props}
    />
  ));

  const formatDisplayDate = (val: any) => {
    if (!val) return "";

    const date = new Date(val);
    if (isNaN(date.getTime())) return "";

    return date.toLocaleDateString();
  };

  /* ================= WEB CALENDAR STYLES ================= */
  const calendarStyles = `
    .react-datepicker {
      font-family: Inter, sans-serif;
      border: 1px solid #d1d5db;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      z-index: 9999 !important;
    }
    .custom-datepicker-popper {
      z-index: 100000 !important;
      position: fixed !important;
    }
    .react-datepicker-popper {
      z-index: 9999 !important;
    }
    .react-datepicker__day--selected {
      background-color: #2563eb;
    }
      .react-datepicker-wrapper {
    border: 0;
    padding: 0;
    display: inline-flex;
}
      
  `;

  return (
    <View style={{ marginBottom: marginBottom }}>
      {Platform.OS === "web" && <style>{calendarStyles}</style>}

      {/* ================= INPUT ================= */}
      <Pressable
        style={{ width: "100%" }}
        onPressIn={() => {
          if (!disabled && !readonly) {
            if (Platform.OS === "web") {
              setWebOpen(true);
            } else {
              setShowPicker(true);
            }
          }
        }}
      >
        <TextInput
          mode="outlined"
          label={label ? `${label}${required ? " *" : ""}` : undefined}
          value={value ? formatDisplayDate(value) : ""}
          placeholder={placeholder}
          editable={false}
          pointerEvents="none"
          error={!!error}
          onPressIn={() => {
            if (!disabled && !readonly) {
              if (Platform.OS === "web") {
                setWebOpen(true);
              } else {
                setShowPicker(true);
              }
            }
          }}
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
            <TextInput.Icon
              icon={() => <Calendar size={20} color="#2563eb" />}
              onPress={() => {
                if (!disabled && !readonly) {
                  if (Platform.OS === "web") {
                    setWebOpen(true);
                  } else {
                    setShowPicker(true);
                  }
                }
              }}
            />
          }
        />
      </Pressable>

      {/* ================= WEB PICKER ================= */}
      {Platform.OS === "web" && !disabled && !readonly && (
        <DatePicker
          selected={value}
          onChange={handleWebChange}
          dateFormat="dd/MM/yyyy HH:mm"
          // showTimeSelect
          // timeIntervals={30}
          showYearDropdown
          showMonthDropdown
          scrollableYearDropdown
          yearDropdownItemNumber={100}
          dropdownMode="select"
          customInput={<CustomInput />}
          open={webOpen}
          onClickOutside={() => setWebOpen(false)}
          popperPlacement="bottom-start"
          popperClassName="custom-datepicker-popper"
          portalId="root-portal"
          minDate={disablePastDates ? today : undefined}
          maxDate={disableFutureDates ? todayEnd : undefined}
        />
      )}

      {/* ================= MOBILE PICKER ================= */}
      {showPicker && Platform.OS !== "web" && (
        <DateTimePicker
          value={value || new Date()}
          mode="datetime"
          display="default"
          onChange={handleMobileChange}
          minimumDate={disablePastDates ? today : undefined}
        />
      )}

      {/* ================= ERROR ================= */}
      <HelperText type="error" visible={!!error}>
        {error}
      </HelperText>
    </View>
  );
};

export default CustomDatePicker;
