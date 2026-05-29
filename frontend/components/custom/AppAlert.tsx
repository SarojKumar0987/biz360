import { CheckCircle, Info, XCircle } from "lucide-react-native";
import React from "react";
import {
  Animated,
  Easing,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import bharatConnectLogo from "../../assets/images/bharat-connect/Bharat_Connect_Primary_Logo.png";
import BharatConnectLoader from "../bharatConnectLoader/BharatConnectLoader";

interface AppAlertProps {
  visible: boolean;
  type:
    | "success"
    | "error"
    | "info"
    | "warning"
    | "proceed"
    | "skipped"
    | "upload"
    | "2fa-warning"
    | "bc-request"
    | "bc-identity-verification"
    | "bc-invitation"
    | "bc-success"
    | "bc-add-buyer"
    | "response-error";
  message: string;
  onClose: () => void;
  onConfirm?: () => void;
  onProceed?: () => void;
  onCancel?: () => void;
  checkBoxText?: string;
  skipTitle?: string;
  confirmText?: string;
  cancelText?: string;
}

export default function AppAlert({
  visible,
  type,
  message,
  onClose,
  onConfirm,
  onProceed,
  onCancel,
  checkBoxText,
  skipTitle,
  confirmText,
  cancelText,
}: AppAlertProps) {
  const scaleAnim = React.useRef(new Animated.Value(0.5)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  const [checked, setChecked] = React.useState(false);

  React.useEffect(() => {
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
      scaleAnim.setValue(0.5);
      opacityAnim.setValue(0);
      setChecked(false);
    }
  }, [visible]);

  React.useEffect(() => {
    // type === "bc-request" ||
    if (visible && type === "bc-identity-verification") {
      const timer = setTimeout(() => {
        onClose?.();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [visible, type]);

  const getColor = () => {
    switch (type) {
      case "success":
        return "#10b981";
      case "error":
        return "#ef4444";
      case "info":
        return "#9333ea";
      case "warning":
        return "#ef4444";
      case "2fa-warning":
        return "#b654eb";
      default:
        return "#000";
    }
  };

  if (type === "warning") {
    return (
      <Modal animationType="fade" transparent visible={visible}>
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
            <Info size={80} color="#facc15" />
            <Text
              style={[{ color: getColor() }]}
              className=" text-lg md:text-xl xl:text-2xl font-bold mt-4 mb-6 text-center"
            >
              {message}
            </Text>
            <View style={{ flexDirection: "row", gap: 20 }}>
              <TouchableOpacity
                onPress={() => {
                  onClose();

                  onConfirm?.();
                }}
                style={{
                  backgroundColor: "#34d399",
                  paddingVertical: 12,
                  paddingHorizontal: 35,
                  borderRadius: 10,
                }}
                className="mt-2"
              >
                <Text style={styles.buttonText}>Confirm</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  onClose();
                }}
                style={{
                  backgroundColor: "#ef4444",
                  paddingVertical: 12,
                  paddingHorizontal: 35,
                  borderRadius: 10,
                }}
                className="mt-2"
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    );
  }

  if (type === "skipped") {
    return (
      <Modal animationType="fade" transparent visible={visible}>
        <View style={styles.overlay}>
          <Animated.View
            style={[
              styles.container,
              {
                transform: [{ scale: scaleAnim }],
                opacity: opacityAnim,
                width: "92%",
                maxWidth: 520,
                paddingVertical: 40,
                paddingHorizontal: 30,
              },
            ]}
          >
            {/* Title */}
            <Text
              style={{
                fontSize: 24,
                fontWeight: "700",
                color: "#1f2937",
                textAlign: "center",
                marginBottom: 20,
              }}
            >
              {skipTitle} {/* Primary User Registration Skipped */}
            </Text>

            {/* Red Warning Icon */}
            <View
              style={{
                width: 140,
                height: 140,
                borderRadius: 140,
                backgroundColor: "#ef4444",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 25,
              }}
            >
              <Text style={{ fontSize: 65, color: "white", marginTop: -5 }}>
                !
              </Text>
            </View>

            {/* Subtitle */}
            <Text
              style={{
                fontSize: 16,
                textAlign: "center",
                color: "#374151",
                marginBottom: 30,
              }}
            >
              Please Confirm to do user registration later
            </Text>

            {/* Buttons */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                gap: 14,
              }}
            >
              {/* Confirm */}
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onConfirm?.();
                }}
                style={{
                  backgroundColor: "#6366f1",
                  paddingVertical: 12,
                  paddingHorizontal: 35,
                  borderRadius: 10,
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 16, fontWeight: "600" }}
                >
                  Confirm
                </Text>
              </TouchableOpacity>

              {/* Back */}
              <TouchableOpacity
                onPress={() => {
                  onClose();
                }}
                style={{
                  backgroundColor: "#34d399",
                  paddingVertical: 12,
                  paddingHorizontal: 35,
                  borderRadius: 10,
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 16, fontWeight: "600" }}
                >
                  Back
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    );
  }

  if (type === "bc-invitation" || type === "bc-add-buyer") {
    return (
      <Modal animationType="fade" transparent visible={visible}>
        <View style={styles.overlay}>
          <Animated.View
            style={[
              styles.container,
              {
                transform: [{ scale: scaleAnim }],
                opacity: opacityAnim,
                width: "98%",
                maxWidth: 600,
                paddingVertical: 32,
                paddingHorizontal: 28,
              },
            ]}
          >
            {/* Title */}
            <Text
              style={{
                fontSize: 22,
                fontWeight: "700",
                color: "#6366f1",
                textAlign: "center",
                marginBottom: 14,
              }}
            >
              {message}
            </Text>

            {/* Description */}
            <Text
              style={{
                fontSize: 15,
                lineHeight: 22,
                textAlign: "center",
                color: "#4b5563",
                marginBottom: 26,
              }}
            >
              {type === "bc-add-buyer"
                ? "This buyer is not currently added as counterparty on Bharat Connect for business. Please add them to onboard on our platform to access Bharat Connect-enabled services."
                : "This counterparty is not currently registered on Bharat Connect for business. Invite them to onboard on our platform to access Bharat Connect-enabled services.\n On-boarding subjected to business verification."}
            </Text>

            {/* Bharat Connect Logo */}
            <View
              style={{
                width: 100,
                height: 80,
                borderRadius: 12,
                // backgroundColor: "#f9fafb",
                justifyContent: "center",
                alignItems: "center",
                alignSelf: "center",
                marginBottom: 30,
              }}
            >
              <Image
                source={bharatConnectLogo}
                style={{
                  width: 180,
                  height: 100,
                }}
                resizeMode="contain"
              />
            </View>

            {/* Buttons */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                gap: 14,
              }}
            >
              {/* Invite */}
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onConfirm?.();
                }}
                style={{
                  backgroundColor: "#6366f1",
                  paddingVertical: 12,
                  paddingHorizontal: 28,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 15, fontWeight: "600" }}
                >
                  {type === "bc-add-buyer"
                    ? "Add Counterparty"
                    : "Invite Counterparty"}
                </Text>
              </TouchableOpacity>

              {/* Skip */}
              <TouchableOpacity
                onPress={onClose}
                style={{
                  backgroundColor: "#ef4444",
                  paddingVertical: 12,
                  paddingHorizontal: 28,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 15, fontWeight: "600" }}
                >
                  Skip for Now
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    );
  }

  if (type === "2fa-warning") {
    return (
      <Modal animationType="fade" transparent visible={visible}>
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
            <Info size={80} color="#facc15" />

            {/* Red Warning Icon */}
            <Text style={[styles.message, { color: getColor() }]}>
              {message}
            </Text>

            {/* Buttons */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                gap: 14,
              }}
            >
              {/* Confirm */}
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onConfirm?.();
                }}
                style={{
                  backgroundColor: "#6366f1",
                  paddingVertical: 12,
                  paddingHorizontal: 35,
                  borderRadius: 10,
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 16, fontWeight: "600" }}
                >
                  Ok
                </Text>
              </TouchableOpacity>

              {/* Back */}
              <TouchableOpacity
                onPress={() => {
                  onClose();
                }}
                style={{
                  backgroundColor: "#34d399",
                  paddingVertical: 12,
                  paddingHorizontal: 35,
                  borderRadius: 10,
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 16, fontWeight: "600" }}
                >
                  Skip
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    );
  }

  if (type === "response-error") {
    return (
      <Modal animationType="fade" transparent visible={visible}>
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
            <Info size={80} color="#ef4444" />

            {/* Title */}
            <Text
              style={{
                fontSize: 22,
                fontWeight: "700",
                color: "#374151",
                textAlign: "center",
                marginBottom: 25,
              }}
            >
              {message || "Unable to Fetch Banking details"}
            </Text>

            {/* Buttons */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                gap: 16,
              }}
            >
              {/* Edit Details (Purple) */}
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onConfirm?.();
                }}
                style={{
                  backgroundColor: "#6366f1",
                  paddingVertical: 12,
                  paddingHorizontal: 32,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 16,
                    fontWeight: "600",
                  }}
                >
                  {confirmText || "Edit Details"}
                </Text>
              </TouchableOpacity>

              {/* Cancel (Red) */}
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onCancel?.();
                }}
                style={{
                  backgroundColor: "#ef4444",
                  paddingVertical: 12,
                  paddingHorizontal: 32,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 16,
                    fontWeight: "600",
                  }}
                >
                  {cancelText || "Cancel"}
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    );
  }

  if (type === "upload") {
    return (
      <Modal animationType="fade" transparent visible={visible}>
        <View style={styles.overlay}>
          <Animated.View
            style={[
              styles.container,
              {
                transform: [{ scale: scaleAnim }],
                opacity: opacityAnim,
                width: "92%",
                maxWidth: 520,
                paddingVertical: 40,
                paddingHorizontal: 30,
              },
            ]}
          >
            {/* Red Warning Icon */}
            {/* <View
              style={{
                width: 140,
                height: 140,
                borderRadius: 140,
                backgroundColor: "#ef4444",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 25,
              }}
            >
            </View> */}
            <XCircle size={110} color="#ef4444" />

            {/* Subtitle */}
            <Text
              style={{
                fontSize: 24,
                textAlign: "center",
                color: "#374151",
                marginBottom: 30,
              }}
            >
              Business Verification Failed, Please Add Supporting Document
            </Text>

            {/* Buttons */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                gap: 14,
              }}
            >
              {/* Upload */}
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onConfirm?.();
                }}
                style={{
                  backgroundColor: "#6366f1",
                  paddingVertical: 12,
                  paddingHorizontal: 35,
                  borderRadius: 10,
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 16, fontWeight: "600" }}
                >
                  Upload
                </Text>
              </TouchableOpacity>

              {/* Back */}
              <TouchableOpacity
                onPress={() => {
                  onClose();
                }}
                style={{
                  backgroundColor: "#34d399",
                  paddingVertical: 12,
                  paddingHorizontal: 35,
                  borderRadius: 10,
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 16, fontWeight: "600" }}
                >
                  Retry
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    );
  }

  if (type === "bc-request" || type === "bc-identity-verification") {
    return (
      <Modal animationType="fade" transparent visible={visible}>
        <View style={styles.overlay}>
          <Animated.View
            style={[
              styles.container,
              {
                transform: [{ scale: scaleAnim }],
                opacity: opacityAnim,
                width: "92%",
                maxWidth: 520,
                paddingVertical: 40,
                paddingHorizontal: 30,
              },
            ]}
          >
            {/* Title */}
            <Text
              style={{
                fontSize: 22,
                fontWeight: "700",
                color:
                  type === "bc-identity-verification" ? "#60cfa5" : "#6366f1",
                textAlign: "center",
                marginBottom: 25,
              }}
            >
              {message}
            </Text>

            {/* Loader */}
            <View style={{ marginVertical: 30 }}>
              <BharatConnectLoader />
            </View>

            {/* Info Text */}
            <Text
              style={{
                fontSize: 10,
                marginTop: 15,
                textAlign: "center",
                color: "#6b7280",
                lineHeight: 20,
              }}
            >
              Post submission of on-boarding request, we will redirect you to
              Bharat Connect for business consent page where you need to verify
              your identity related to your business.
            </Text>
          </Animated.View>
        </View>
      </Modal>
    );
  }

  if (type === "bc-success") {
    return (
      <Modal animationType="fade" transparent visible={visible}>
        <View style={styles.overlay}>
          <Animated.View
            style={[
              styles.container,
              {
                transform: [{ scale: scaleAnim }],
                opacity: opacityAnim,
                width: "96%",
                maxWidth: 600,
                paddingVertical: 35,
                paddingHorizontal: 28,
              },
            ]}
          >
            {/* Success Icon */}
            <CheckCircle size={80} color="#10b981" />

            {/* Title */}
            <Text
              style={{
                fontSize: 22,
                fontWeight: "700",
                color: "#10b981",
                textAlign: "center",
                marginTop: 12,
                marginBottom: 16,
              }}
            >
              Bharat Connect for business Verification Successful
            </Text>

            {/* Bharat Connect Logo */}
            <View
              style={{
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <Image
                source={bharatConnectLogo}
                style={{
                  width: 200,
                  height: 90,
                }}
                resizeMode="contain"
              />
            </View>

            {/* B2BID */}
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#374151",
                marginBottom: 28,
                textAlign: "center",
              }}
            >
              B2BID - B2B455436
            </Text>

            {/* Buttons */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                gap: 16,
              }}
            >
              {/* Explore Bharat Connect */}
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onConfirm?.();
                }}
                style={{
                  backgroundColor: "#6366f1",
                  paddingVertical: 12,
                  paddingHorizontal: 28,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 15,
                    fontWeight: "600",
                  }}
                >
                  Explore Bharat Connect
                </Text>
              </TouchableOpacity>

              {/* Go to Dashboard */}
              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onCancel?.();
                }}
                style={{
                  backgroundColor: "#34d399",
                  paddingVertical: 12,
                  paddingHorizontal: 28,
                  borderRadius: 8,
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 15,
                    fontWeight: "600",
                  }}
                >
                  Go to Dashboard
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    );
  }

  if (type === "proceed") {
    const listItems = message.split("\n");

    return (
      <Modal animationType="fade" transparent visible={visible}>
        <View style={styles.overlay}>
          <Animated.View
            style={[
              styles.container,
              {
                transform: [{ scale: scaleAnim }],
                opacity: opacityAnim,
                width: "92%",
                maxWidth: 650,
                paddingVertical: 40,
                paddingHorizontal: 35,
              },
            ]}
          >
            {/* Title */}
            <Text
              style={{
                fontSize: 24,
                fontWeight: "700",
                color: "#5b21b6",
                textAlign: "center",
                width: "100%",
                marginBottom: 20,
              }}
            >
              Important Instruction for Verification
            </Text>

            {/* Subtitle */}
            <Text
              style={{
                fontSize: 16,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 15,
              }}
            >
              Please read the instructions carefully and check the box below to
              proceed
            </Text>

            {/* ===== SCROLLABLE LIST ONLY ===== */}
            <ScrollView
              style={{ maxHeight: 250, width: "100%" }}
              showsVerticalScrollIndicator={false}
            >
              {listItems.map((item, index) => (
                <View
                  key={index}
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                    marginBottom: 15,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 20,
                      color: "#4f46e5",
                      marginRight: 10,
                    }}
                  >
                    ➤
                  </Text>
                  <Text style={{ fontSize: 15, flex: 1, color: "#374151" }}>
                    {item}
                  </Text>
                </View>
              ))}
            </ScrollView>

            {/* ===== FIXED CHECKBOX ===== */}
            <TouchableOpacity
              onPress={() => setChecked(!checked)}
              style={{
                flexDirection: "row",
                alignItems: "flex-start",
                marginTop: 25,
                marginBottom: 25,
                gap: 12,
              }}
            >
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 6,
                  borderWidth: 2,
                  borderColor: "#10b981",
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: checked ? "#10b981" : "white",
                }}
              >
                {checked && (
                  <Text
                    style={{ color: "white", fontSize: 16, fontWeight: "700" }}
                  >
                    ✓
                  </Text>
                )}
              </View>

              <Text style={{ fontSize: 16, flex: 1, color: "#111827" }}>
                {checkBoxText ||
                  "I confirm that the GSTIN and bank-linked mobile number provided are accurate and belong to my business."}
              </Text>
            </TouchableOpacity>

            {/* ===== FIXED BUTTONS ===== */}
            <View
              style={{
                flexDirection: "row",
                gap: 14,
                width: "100%",
                justifyContent: "center",
              }}
            >
              <TouchableOpacity
                disabled={!checked}
                onPress={() => {
                  onClose();
                  onProceed?.();
                }}
                style={{
                  backgroundColor: checked ? "#4f46e5" : "#9ca3af",
                  paddingVertical: 14,
                  flexGrow: 1,
                  flexBasis: "48%",
                  borderRadius: 10,
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 16,
                    fontWeight: "600",
                    textAlign: "center",
                  }}
                >
                  Proceed to Auto fill
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onCancel?.();
                }}
                style={{
                  backgroundColor: "#34d399",
                  paddingVertical: 14,
                  flexGrow: 1,
                  flexBasis: "48%",
                  borderRadius: 10,
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 16,
                    fontWeight: "600",
                    textAlign: "center",
                  }}
                >
                  Cancel to Edit
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal animationType="fade" transparent visible={visible}>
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
          {type === "success" ? (
            <CheckCircle size={80} color="#4ade80" />
          ) : type === "error" ? (
            <XCircle size={80} color="#ef4444" />
          ) : (
            <Info size={80} color="#facc15" />
          )}

          <Text style={[styles.message, { color: getColor() }]}>{message}</Text>

          <TouchableOpacity
            onPress={() => {
              onClose();
              onConfirm?.();
            }}
            style={styles.button}
          >
            <Text style={styles.buttonText}>OK</Text>
          </TouchableOpacity>
        </Animated.View>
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
    elevation: 10,
  },
  message: {
    fontSize: 20,
    fontWeight: "700",
    color: "#10b981",
    marginVertical: 20,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#4f46e5",
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 10,
    marginTop: 10,
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
});
