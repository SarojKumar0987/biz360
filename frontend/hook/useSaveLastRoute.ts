import { getAdminId, getBusiness } from "@/utility/siteConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, usePathname } from "expo-router";
import React from "react";

const AUTH_ROUTES = ["/", "/login", "/signup", "/admin/login"];

export const useSaveLastRoute = () => {
  const pathname = usePathname();

  React.useEffect(() => {
    if (!AUTH_ROUTES.includes(pathname)) {
      AsyncStorage.setItem("last_route", pathname);
    }
  }, [pathname]);

  React.useEffect(() => {
    const checkAuth = async () => {
      try {
        const isAuthenticated = await AsyncStorage.getItem("isAuthenticated");
        const userId = await AsyncStorage.getItem("userId");
        const admin_id = await getAdminId();
        const businessData = await getBusiness();
        if (businessData) {
          JSON.parse(businessData);
        }
        requestAnimationFrame(async () => {
          if (isAuthenticated === "true" && (userId || admin_id)) {
            const lastRoute = await AsyncStorage.getItem("last_route");
            if (lastRoute) {
              router.replace(lastRoute as any);
            } else {
              router.replace("/signup");
            }
          } else {
            if (!AUTH_ROUTES.includes(pathname)) {
              router.replace("/");
            }
          }
        });
      } catch {
        requestAnimationFrame(() => {
          router.replace("/");
        });
      }
    };

    checkAuth();
  }, []);
};
