import React from "react";
import {
    ActivityIndicator,
    Platform,
    StyleSheet,
    Text,
    View,
} from "react-native";

const LoadingScreen = () => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={Platform.OS === "web" ? 60 : "large"} />

      <Text style={styles.text}>Please wait...</Text>
    </View>
  );
};

export default LoadingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 20,
  },

  text: {
    marginTop: 20,
    fontSize: Platform.OS === "web" ? 22 : 18,
    fontWeight: "500",
    color: "#333",
    textAlign: "center",
  },
});