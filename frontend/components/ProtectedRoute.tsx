import AsyncStorage from "@react-native-async-storage/async-storage";
import { usePathname, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    async function check() {
      const token = await AsyncStorage.getItem("authToken");

      // User NOT logged in → only /login allowed
      if (!token) {
        if (pathname !== "/(auth)/login") {
          router.replace("/(auth)/login");
        }
        setIsAuthenticated(false);
        setLoading(false);
        return;
      }

      // User HAS token → block login & signup routes
      if (
        token &&
        (pathname === "/(auth)/login" || pathname === "/(auth)/signup")
      ) {
        router.replace("/dashboard");
        return;
      }

      setIsAuthenticated(true);
      setLoading(false);
    }

    check();
  }, [pathname]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <>{isAuthenticated && children}</>;
}
