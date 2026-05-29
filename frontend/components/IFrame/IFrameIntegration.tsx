import React, { useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import BharatConnectLoader from "../bharatConnectLoader/BharatConnectLoader";
import { useWindowDimensions, Dimensions } from "react-native";

interface IFrameIntegrationProps {
  url: string;
  loadingMessage?: string;
  onSuccess?: () => void;
  onFail?: () => void;
}

const IFrameIntegration = ({
  url,
  loadingMessage,
  onSuccess,
  onFail,
}: IFrameIntegrationProps) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const { width, height } = useWindowDimensions();

  const screenHeight = Dimensions.get("window").height;
  const isMobile = width < 480;
  const isTablet = width >= 480 && width < 768;

  /** Web: Listen to postMessage from iframe */
  useEffect(() => {
    if (Platform.OS !== "web") return;

    const handleMessage = (event: MessageEvent) => {
      console.log("Iframe message:", event.data);

      if (event.data?.action === "consent" && event.data?.status === "ACCEPT") {
        onSuccess?.();
      }

      if (event.data?.status === "FAIL") {
        onFail?.();
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <View style={[styles.container, isMobile && { height }]}>
      {!isLoaded && <BharatConnectLoader message={loadingMessage} />}

      <View
        style={[
          styles.webWrapper,
          isMobile && {
            minHeight: height,
            borderRadius: 0, // Full screen feel
          },
          isTablet && {
            minHeight: 700,
          },
        ]}
      >
        {Platform.OS === "web" ? (
          <iframe
            ref={iframeRef}
            src={url}
            onLoad={() => setIsLoaded(true)}
            style={styles.iframe}
          />
        ) : (
          <WebView
            source={{ uri: url }}
            onLoadEnd={() => setIsLoaded(true)}
            javaScriptEnabled
            domStorageEnabled
            startInLoadingState
            style={{
              flex: 1,
              height: isMobile ? screenHeight : undefined,
            }}
          />
        )}
      </View>
    </View>
  );
};

export default IFrameIntegration;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
  },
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
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6b7280",
  },
  loaderLogo: {
    width: 90,
    height: 90,
    marginBottom: 14,
  },
  spinnerWrapper: {
    width: 80,
    height: 80,
    justifyContent: "center",
    alignItems: "center",
  },

  logoInside: {
    position: "absolute",
    width: 36,
    height: 36,
  },
  webWrapper: {
    flex: 1,
    minHeight: 500,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#f3f4f6",
  },
  iframe: {
    width: "100%",
    height: "100%",
    border: "none",
  } as any,
});
