import bharatConnectLogo from "@/assets/images/bharat-connect/Bharat_Connect_Primary_Logo.png";
import React from "react";
import {
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

interface ConnectBusinessAlertProps {
  visible?: boolean;
  message: string;
  onClose: () => void;
  onProceed?: () => void;
}

export const ConnectBusinessAlert: React.FC<ConnectBusinessAlertProps> = ({
  visible,
  message,
  onClose,
  onProceed,
}) => {
  const { width } = useWindowDimensions();

  const isMobile = width < 480;
  const isTablet = width >= 480 && width < 768;
  const isWeb = Platform.OS === "web";
  const scaleAnim = React.useRef(new Animated.Value(0.9)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  const [checked, setChecked] = React.useState(false);

  const keyBenefitItems = message.split("\n");

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0.9);
      opacityAnim.setValue(0);
      setChecked(false);
    }
  }, [visible]);

  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.container,
            { padding: isMobile ? 20 : 28 },
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          {/* ===== TITLE ===== */}
          <Text style={[styles.title, { fontSize: isMobile ? 17 : 20 }]}>
            Connect Your Business to Bharat Connect for business
          </Text>

          {/* ===== SUBTITLE ===== */}
          <Text
            style={[
              styles.subtitle,
              { fontSize: isMobile ? 12 : 13, lineHeight: 16 },
            ]}
          >
            Enable secure, government-backed B2B payments, bill fetch and faster
            collections in one place. Link your business once and unlock
            seamless transactions with verified buyers.
          </Text>

          {/* ===== CONTENT ===== */}
          <View
            style={[styles.contentRow, isMobile && { flexDirection: "column" }]}
          >
            {/* LEFT : BENEFITS */}
            <View style={[styles.keyBanefitRow, isMobile && { flex: 0 }]}>
              <Text style={[styles.sectionTitle, isMobile && { fontSize: 13 }]}>
                Key Benefits
              </Text>

              {keyBenefitItems.map((item, index) => (
                <View key={index} style={styles.benefitRow}>
                  <View style={styles.checkIcon}>
                    <Text style={styles.checkIconText}>✓</Text>
                  </View>
                  <Text
                    style={[
                      styles.benefitText,
                      { fontSize: isMobile ? 12 : 13, lineHeight: 16 },
                    ]}
                  >
                    {item}
                  </Text>
                </View>
              ))}
            </View>

            {/* RIGHT : LOGO */}
            <View
              style={[
                styles.logoBox,
                isMobile && {
                  width: "100%",
                  height: 100,
                  marginTop: 12,
                },
              ]}
            >
              <Image
                source={bharatConnectLogo}
                resizeMode="contain"
                style={styles.logoImage}
              />
            </View>
          </View>

          {/* ===== CHECKBOX ===== */}
          <TouchableOpacity
            // focusable={false}
            onPress={() => setChecked(!checked)}
            style={[
              styles.checkboxRow,
              Platform.OS === "web"
                ? ({ outlineStyle: "none" } as any)
                : null,
            ]}
            activeOpacity={0.8}
            {...(Platform.OS === "web" && {
              focusable: false,
              tabIndex: -1,
            })}
          >
            <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
              {checked && <Text style={styles.checkboxTick}>✓</Text>}
            </View>

            <Text
              style={[styles.checkboxText, { fontSize: isMobile ? 11 : 12 }]}
            >
              I authorize Biz360 to share my business information with
              Bharat Connect for business and Easebuzz for onboarding purposes.
            </Text>
          </TouchableOpacity>

          {/* ===== BUTTONS ===== */}
          <View
            style={[
              styles.buttonRow,
              isMobile && { flexDirection: "column", gap: 10 },
            ]}
          >
            <TouchableOpacity
              disabled={!checked}
              onPress={() => {
                // onClose();
                onProceed?.();
              }}
              style={[
                styles.primaryBtn,
                isMobile && {
                  flex: undefined, // IMPORTANT FOR MOBILE
                  width: "100%",
                  paddingVertical: 14,
                },
                !checked && styles.primaryBtnDisabled,
              ]}
            >
              <Text style={[styles.primaryBtnText]}>Onboard Now</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              style={[
                styles.secondaryBtn,
                isMobile && {
                  flex: undefined, // IMPORTANT FOR MOBILE
                  width: "100%",
                  paddingVertical: 14,
                },
              ]}
            >
              <Text style={styles.secondaryBtnText}>Skip for Now</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },

  container: {
    width: "92%",
    maxWidth: 640,
    backgroundColor: "#ffffff",
    borderRadius: 16,
  },

  title: {
    fontWeight: "700",
    color: "#4f46e5",
    marginBottom: 8,
  },

  subtitle: {
    color: "#374151",
    lineHeight: 18,
    marginBottom: 18,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
    color: "#111827",
  },

  contentRow: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 18,
  },

  keyBanefitRow: {
    flex: 1,
  },

  benefitRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 8,
  },

  checkIcon: {
    width: 16,
    height: 16,
    borderRadius: 4,
    backgroundColor: "#22c55e",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    marginTop: 2,
  },

  checkIconText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "700",
  },

  benefitText: {
    color: "#374151",
    flex: 1,
  },

  logoBox: {
    width: 200,
    height: 120,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },

  logoImage: {
    width: "100%",
    height: "100%",
  },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 20,
    ...(Platform.OS === "web" && {
      outlineStyle: "none",
    }),
  },

  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: "#4f46e5",
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxChecked: {
    backgroundColor: "#4f46e5",
  },

  checkboxTick: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
  },

  checkboxText: {
    color: "#374151",
    flex: 1,
  },

  buttonRow: {
    flexDirection: "row",
    gap: 12,
  },

  primaryBtn: {
    flex: 1,
    backgroundColor: "#4f46e5",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },

  primaryBtnDisabled: {
    backgroundColor: "#9ca3af",
  },

  primaryBtnText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },

  secondaryBtn: {
    flex: 1,
    backgroundColor: "#ef4444",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },

  secondaryBtnText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
});
