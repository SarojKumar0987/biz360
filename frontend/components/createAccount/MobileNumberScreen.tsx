import { sendOtp } from "@/store/slices/authSlice";
import { useAppSelector } from "@/store/storeRoute";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch } from "react-redux";
import CreateAccountContainer from "@/components/createAccount/CreateAccountContainer";

const MobileNumberScreen: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  const dispatch = useDispatch();
  const [mobile, setMobile] = useState("");
  const { loading } = useAppSelector((state) => state.auth);

  const isValid = mobile.length === 10;

  const handleSendOtp = () => {
    if (!isValid) {
      alert("Please enter a valid 10-digit mobile number");
      return;
    }
    dispatch(sendOtp({ mobile }));
  };

  return (
    <CreateAccountContainer
      title="Create Account"
      subtitle="Enter your mobile number linked to your business bank accounts"
      onBack={onBack}
    >
      {/* Card Container */}
      <View
        style={{
          width: Platform.OS === "web" ? 420 : 320,
          backgroundColor: "#fff",
          borderRadius: 16,
          paddingVertical: 28,
          paddingHorizontal: 20,
          shadowColor: "#000",
          shadowOpacity: 0.08,
          shadowRadius: 6,
          borderWidth: 1,
          borderColor: "#e5e7eb",
          marginBottom: 50,
        }}
      >
        <Text
          style={{
            fontSize: 13,
            fontWeight: "600",
            color: "#374151",
            marginBottom: 8,
          }}
        >
          ENTER MOBILE NUMBER
        </Text>

        <TextInput
          keyboardType="number-pad"
          value={mobile}
          maxLength={10}
          onChangeText={setMobile}
          placeholder="Mobile Number"
          placeholderTextColor="#9CA3AF"
          style={{
            borderWidth: 1,
            borderColor: "#d1d5db",
            borderRadius: 8,
            paddingVertical: 12,
            paddingHorizontal: 14,
            fontSize: 16,
            color: "#111827",
          }}
        />

        {mobile.length > 0 && !isValid && (
          <Text style={{ color: "#ef4444", fontSize: 12, marginTop: 6 }}>
            Please enter a valid 10-digit mobile number.
          </Text>
        )}
      </View>

      {/* Bottom Center Button */}
      <TouchableOpacity
        disabled={loading}
        onPress={handleSendOtp}
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: isValid ? "#2563eb" : "#93c5fd",
          justifyContent: "center",
          alignItems: "center",
          shadowColor: "#000",
          shadowOpacity: 0.2,
          shadowRadius: 6,
          marginBottom: Platform.OS === "web" ? 20 : 40,
        }}
      >
        <MaterialIcons name="arrow-forward" size={28} color="#fff" />
      </TouchableOpacity>
    </CreateAccountContainer>
  );
};

export default MobileNumberScreen;
