import AsyncStorage from "@react-native-async-storage/async-storage";
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { router } from "expo-router";
import { Alert } from "react-native";
import siteConfig, {
  BASE_URL,
  getRefreshToken,
  REFRESH_TOKEN,
  USER_TOKEN,
} from "./siteConfig";

// Set Auth Header
const setAuthHeader = async (
  config: InternalAxiosRequestConfig,
  tokenKey: string
) => {
  const token = await AsyncStorage.getItem(tokenKey);
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

// Logout & redirect for Expo Router
const handleUnauthorized = async () => {
  const userType = await AsyncStorage.getItem("user_type");
  const lastRoute = await AsyncStorage.getItem("last_route");

  await AsyncStorage.clear();

// Store the last route when logout
  if (lastRoute) {
    await AsyncStorage.setItem("last_route", lastRoute);
  }

  router.replace("/(auth)/login");
};

// Auto Refresh Token
const handle401 = async (error: AxiosError) => {
  const originalRequest: any = error.config;

  if (error.response?.status === 401 && !originalRequest._retry) {
    originalRequest._retry = true;

    try {
      const refreshToken = await getRefreshToken();
      const payload = {
        refresh_token: refreshToken,
      };
      const res = await refApi.post(siteConfig.REFRESH_TOKEN, payload);

      const newToken = res.data?.data?.access_token;
      const newRefreshToken = res.data?.data?.refresh_token;

      await AsyncStorage.setItem(USER_TOKEN, newToken);
      await AsyncStorage.setItem(REFRESH_TOKEN, newRefreshToken);

      originalRequest.headers.Authorization = `Bearer ${newToken}`;

      return authApi(originalRequest);
    } catch (err) {
      Alert.alert("Session Expired", "Please login again.");
      await handleUnauthorized();
      return Promise.reject(err);
    }
  }

  return Promise.reject(error);
};

// Auth API
const authApi = axios.create({ baseURL: BASE_URL });
authApi.interceptors.request.use(
  (c) => setAuthHeader(c, USER_TOKEN),
  (e) => Promise.reject(e)
);
authApi.interceptors.response.use((r) => r, handle401);

// Refresh API
const refApi = axios.create({ baseURL: BASE_URL });
refApi.interceptors.request.use(
  (c) => setAuthHeader(c, REFRESH_TOKEN),
  (e) => Promise.reject(e)
);

// Public API
const publicApi = axios.create({ baseURL: BASE_URL });

export { authApi, publicApi };
