import { useSaveLastRoute } from "@/hook/useSaveLastRoute";
import { Stack } from "expo-router";
import React from "react";
import { StyleSheet, View } from "react-native";
import "react-native-gesture-handler";
import { Provider as PaperProvider } from "react-native-paper";
import "react-native-reanimated";
import { Provider } from "react-redux";
import { store } from "../store";
import { AlertProvider } from "./context/AlertContext";
import "./global.css";

export default function RootLayout() {
  useSaveLastRoute();

  return (
    <Provider store={store}>
      <PaperProvider>
        <AlertProvider>
          <View style={styles.container}>
            <Stack
              screenOptions={{
                headerShown: false,
              }}
            />
          </View>
        </AlertProvider>
      </PaperProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
