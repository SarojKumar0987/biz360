import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Modal,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
} from "react-native";
import * as Yup from "yup";
import FormTextInput from "../formsComponents/FormTextInput";

interface TwoFAPinModalProps {
  visible: boolean;
  pin: string;
  confirmPin: string;
  onChangePin: (v: string) => void;
  onChangeConfirmPin: (v: string) => void;
  onCreatePin: () => void;
  onSkip: () => void;
  onClose: () => void;
}

const TwoFAPinModal = ({
  visible,
  pin,
  confirmPin,
  onChangePin,
  onChangeConfirmPin,
  onCreatePin,
  onSkip,
  onClose,
}: TwoFAPinModalProps) => {
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 250,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.9);
      opacityAnim.setValue(0);
    }
  }, [visible]);

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.container,
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          {/* Title */}
          <Text style={styles.title}>
            Secure Your Business Profile with 2FA
          </Text>

          {/* Description */}
          <Text style={styles.subtitle}>
            We recommend setting a 6-digit Security PIN for safer logins and
            transaction approvals.
          </Text>

          {/* PIN */}
          <FormTextInput
            placeholder="Enter Six Digit PIN"
            value={pin}
            onChangeText={onChangePin}
            keyboardType="number-pad"
            maxLength={6}
          />

          {/* Confirm PIN */}
          <View style={{ marginTop: 12 }}>
            <FormTextInput
              placeholder="Confirm Six Digit PIN"
              value={confirmPin}
              onChangeText={onChangeConfirmPin}
              keyboardType="number-pad"
              maxLength={6}
            />
          </View>

          {/* Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity
              onPress={() => {
                onClose();
                onCreatePin();
              }}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryText}>Create PIN</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                onClose();
                onSkip();
              }}
              style={styles.secondaryBtn}
            >
              <Text style={styles.secondaryText}>Skip for Now</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            You can enable 2FA anytime from Settings → Security.
          </Text>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "92%",
    maxWidth: 520,
    backgroundColor: "white",
    borderRadius: 20,
    paddingVertical: 35,
    paddingHorizontal: 28,
    elevation: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#4f46e5",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: "#4b5563",
    textAlign: "center",
    marginBottom: 25,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 25,
  },
  primaryBtn: {
    flex: 1,
    backgroundColor: "#6366f1",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  primaryText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: "#ef4444",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  secondaryText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 15,
    textAlign: "center",
  },
});

export default TwoFAPinModal;
