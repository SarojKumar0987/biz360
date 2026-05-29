import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import HomeScreen from "../(tabs)/HomeScreen";
import LoadingScreen from "../(tabs)/loadingScreen";
import { CountryProvider } from "../context/CountryContext";

export default function Index() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem("user_country");
        if (!saved) {
          const res = await fetch("https://ipapi.co/json");
          const { country_name = "Unknown", country_code = "XX" } =
            await res.json();

          await AsyncStorage.multiSet([
            ["user_country", country_name],
            ["user_country_code", country_code],
          ]);
        }
      } catch (e) {
        console.log("Country detect error:", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <CountryProvider>
      <HomeScreen />
    </CountryProvider>
  );
}
