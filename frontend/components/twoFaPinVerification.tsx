import React, { useState, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from "react-native";

interface TwoFAPinVerifyProps {
  visible: boolean;
  onVerify: (pin: string) => void;
}

export default function TwoFAPinVerify({
  visible,
  onVerify,
}: TwoFAPinVerifyProps) {
  const [pin, setPin] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const handleChange = (text: string, index: number) => {
    if (!/^\d*$/.test(text)) return;

    const newPin = [...pin];
    newPin[index] = text;
    setPin(newPin);

    if (text && index < pin.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace" && !pin[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleProceed = () => {
    const fullPin = pin.join("");
    if (fullPin.length !== 6) {
      return alert("Enter complete 2FA Pin");
    }

    onVerify(fullPin);
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>
            Please Enter 2FA Pin to Continue
          </Text>

          <View style={styles.pinContainer}>
            {pin.map((v, i) => (
              <TextInput
                key={i}
                value={v}
                ref={(ref) => (inputRefs.current[i] = ref)}
                maxLength={1}
                keyboardType="number-pad"
                style={styles.pinInput}
                onChangeText={(t) => handleChange(t, i)}
                onKeyPress={(e) => handleKeyPress(e, i)}
              />
            ))}
          </View>

          <TouchableOpacity style={styles.proceedBtn} onPress={handleProceed}>
            <Text style={styles.proceedText}>Proceed</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  container: {
    width: "85%",
    maxWidth: 450,
    backgroundColor: "white",
    borderRadius: 20,
    paddingVertical: 35,
    paddingHorizontal: 20,
    alignItems: "center",
  },

  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 25,
    textAlign: "center",
  },

  pinContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "85%",
    marginBottom: 30,
  },

  pinInput: {
    width: 45,
    height: 55,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    textAlign: "center",
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
  },

  proceedBtn: {
    backgroundColor: "#6355d8",
    paddingVertical: 14,
    borderRadius: 12,
    width: "50%",
    alignItems: "center",
  },

  proceedText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "600",
  },
});
