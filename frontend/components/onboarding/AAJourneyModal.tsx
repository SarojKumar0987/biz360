import React, { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

// For mobile
import { WebView } from "react-native-webview";

interface Props {
  url: string;
  onClose: () => void;
  onShare?: () => void;
  onFail?: () => void;
}

export default function AAJourneyModal({
  url,
  onClose,
  onShare,
  onFail,
}: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  const [isLoaded, setIsLoaded] = React.useState(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 80,
        friction: 12,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // useEffect(() => {
  //   const handleMessage = (event: MessageEvent) => {
  //     console.log("Message received:", event.data);

  //     if (event.data?.action === "consent" && event.data?.status === "ACCEPT") {
  //       onShare && onShare();
  //     }
  //   };

  //   window.addEventListener("message", handleMessage);
  //   return () => window.removeEventListener("message", handleMessage);
  // }, []);

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Animated.View
          style={[
            styles.modalContainer,
            { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          {/* Close Button */}
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={{ fontSize: 18 }}>✕</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Web view</Text>

          <View style={styles.webWrapper}>
            {Platform.OS === "web" ? (
              <iframe
                ref={iframeRef}
                src={url}
                onLoad={() => setIsLoaded(true)}
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: 12,
                  border: "1px solid #ddd",
                }}
              />
            ) : (
              <WebView
                source={{ uri: url }}
                onLoadEnd={() => setIsLoaded(true)}
                style={{ flex: 1 }}
                startInLoadingState
                renderLoading={() => (
                  <ActivityIndicator size="large" style={{ marginTop: 40 }} />
                )}
              />
            )}
          </View>

          {/* Buttons */}
          {/* <View style={styles.btnRow}>
            <TouchableOpacity
              style={styles.primaryBtn}
              disabled={!isLoaded}
              onPress={onShare}
            >
              <Text style={styles.primaryText}>Share Data ➜</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.failBtn,
                isLoaded && styles.disabledFail, // only active when NOT loaded
              ]}
              disabled={isLoaded}
              onPress={onFail}
            >
              <Text style={[styles.failText, isLoaded && { opacity: 0.4 }]}>
                If Fail (not to use this) ➜
              </Text>
            </TouchableOpacity>
          </View> */}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  modalContainer: {
    width: Platform.OS === "web" ? "70%" : "95%",
    maxWidth: 900,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    elevation: 10,
  },
  closeBtn: {
    position: "absolute",
    right: 12,
    top: 10,
    padding: 6,
    zIndex: 50,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 15,
  },
  webWrapper: {
    height: 400,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#f2f2f2",
  },
  btnRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginTop: 20,
  },
  primaryBtn: {
    backgroundColor: "#4C5FD5",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  primaryText: {
    color: "#fff",
    fontWeight: "500",
  },
  disabledBtn: {
    backgroundColor: "#ddd",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  disabledText: {
    color: "#777",
  },
  failBtn: {
    backgroundColor: "#FF4D4F",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  disabledFail: {
    opacity: 0.4,
  },
  failText: {
    color: "#fff",
    fontWeight: "500",
  },
});
