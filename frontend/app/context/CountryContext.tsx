import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import LoadingScreen from "../(tabs)/loadingScreen";

type CountryContextType = {
  country: string | null;
  countryCode: string | null;
  isIndia: boolean;
};

const CountryContext = createContext<CountryContextType>({
  country: null,
  countryCode: null,
  isIndia: false,
});

export const useCountry = () => useContext(CountryContext);

export const CountryProvider = ({ children }: any) => {
  const [country, setCountry] = useState<string | null>(null);
  const [countryCode, setCountryCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const c = await AsyncStorage.getItem("user_country");
      const code = await AsyncStorage.getItem("user_country_code");

      setCountry(c);
      setCountryCode(code);
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <CountryContext.Provider
      value={{
        country,
        countryCode,
        isIndia: countryCode === "IN",
      }}
    >
      {children}
    </CountryContext.Provider>
  );
};
