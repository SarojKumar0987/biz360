import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";

import bharatConnectLogo from "@/assets/images/bharat-connect/bharat-connect-logo.png";
import antworksLogo from "@/assets/logo/antworks_only_logo.png";

interface BrandedLoaderProps {
  message?: string;
  type?: "bharat" | "antworks" | "both";
  interval?: number;
}

const BharatConnectLoader = ({
  message,
  type = "bharat",
  interval = 1500,
}: BrandedLoaderProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const logos = [bharatConnectLogo, antworksLogo];

  useEffect(() => {
    if (type !== "both") return; // only rotate when both

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % logos.length);
    }, interval);

    return () => clearInterval(timer);
  }, [type, interval]);

  const getLogo = () => {
    if (type === "bharat") return bharatConnectLogo;
    if (type === "antworks") return antworksLogo;
    return logos[currentIndex]; // both → rotating
  };

  return (
    <View style={styles.loader}>
      <View style={styles.spinnerWrapper}>
        <ActivityIndicator
          size="large"
          style={{ transform: [{ scale: 2 }] }}
        />

        <Image
          source={getLogo()}
          style={styles.logoInside}
          resizeMode="contain"
        />
      </View>

      {message && (
        <Text style={styles.loadingText}>
          {message}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  loader: {
    position: "absolute",
    zIndex: 10,
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  spinnerWrapper: {
    width: 100,
    height: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  logoInside: {
    position: "absolute",
    width: 42,
    height: 42,
  },
  loadingText: {
    marginTop: 14,
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
  },
});

export default BharatConnectLoader;