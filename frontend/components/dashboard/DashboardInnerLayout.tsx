import { useAppAlert } from "@/app/context/AlertContext";
import { updateTwoFaStatus } from "@/store/slices/admin/twoFaStatusSlice";
import {
  getBCOnboardURL,
  postBharatConnectOnboard,
} from "@/store/slices/bharatCcnnectOnboardSlicee";
import {
  clearBusinessData,
  getBusinessDataByBusinessId,
} from "@/store/slices/getBusinessDataByBusinessIdSlice";
import { useAppDispatch } from "@/store/storeRoute";
import { getbusinessId, getIsEnabled2fa } from "@/utility/siteConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { unwrapResult } from "@reduxjs/toolkit";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { Animated, Dimensions, SafeAreaView, ScrollView } from "react-native";
import { useSelector } from "react-redux";
import { useSidebar } from "../../app/context/SidebarContext";
import { ConnectBusinessAlert } from "../bharatConnectPopup/BusinessConnectAlert";
import Header from "./Header";
import Sidebar from "./Sidebar";
const SCREEN_WIDTH = Dimensions.get("window").width;
const isMobile = SCREEN_WIDTH < 1024;

export default function DashboardInnerLayout({ children }: any) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { contentOffset, widthAnim } = useSidebar();
  const [is2faEnabled, setIs2faEnabled] = React.useState<string | null>(null);
  const [visible, setVisible] = React.useState<boolean>(true);
  const [easeBuzzId, setEaseBuzzId] = React.useState<boolean | null>(false);
  const { showAlert } = useAppAlert();

  const { profile: businessData } = useSelector(
    (state: any) => state.businessDataByBusinessId,
  );

  const check2FA = async () => {
    try {
      const value = await getIsEnabled2fa();
      console.log("2FA status:", value);
      setIs2faEnabled(value);
    } catch (error) {
      console.error("Failed to check 2FA status", error);
    }
  };

  useEffect(() => {
    check2FA();
  }, []);

  useEffect(() => {
    const fetchBusinessData = async () => {
      const businessId = await getbusinessId();
      dispatch(getBusinessDataByBusinessId(businessId));
      return () => {
        dispatch(clearBusinessData());
      };
    };
    fetchBusinessData();
  }, [dispatch]);

  const handle2Faskip = async () => {
    const adminId = await getIsEnabled2fa();
    try {
      const resultAction = await dispatch(
        updateTwoFaStatus({
          admin_id: adminId!, // make sure adminId is available
          is_enabled_2fa: false,
        }),
      );

      const data = unwrapResult(resultAction);

      if (data?.status && data?.data) {
        const { is_enabled_2fa } = data.data;

        await AsyncStorage.multiSet([["is_enabled_2fa", is_enabled_2fa ?? ""]]);

        console.log("2FA skipped / disabled successfully");
      }
    } catch (error: any) {
      console.error("Failed to skip 2FA:", error);
    }
  };

  useEffect(() => {
    if (is2faEnabled === "0") {
      showAlert({
        type: "2fa-warning",
        message:
          "For enhanced security, please enable Two-Factor Authentication (2FA) in your account settings.",
        onClose: () => handle2Faskip(),
      });
    }
  }, [is2faEnabled]);

  useEffect(() => {
    const fetchConsentUrl = async () => {
      const businessId = await getbusinessId();
      if (businessId) {
        const res: any = await dispatch(getBCOnboardURL(businessId as any));
        if (res?.meta?.requestStatus === "fulfilled") {
          console.log("get res: ", res);
          const url = res?.payload?.data?.consent_url;
          const easeBuzzId = res?.payload?.data?.easebuzz_id;
          easeBuzzId ? setEaseBuzzId(true) : setEaseBuzzId(false);
          if (url) {
            AsyncStorage.setItem("bcConsentUrl", url);
          }
        }
      }
    };
    fetchConsentUrl();
  }, [dispatch]);

  const handleBharatConnectOnboard = async () => {
    setVisible(false);

    try {
      // Show first alert (loading)
      showAlert({
        type: "bc-request",
        message:
          "We are submitting your on-boarding\nrequest to Bharat Connect for business…",
        persistent: true,
      });

      const businessId = await getbusinessId();

      const res: any = await dispatch(
        postBharatConnectOnboard(businessId as any),
      );

      // If API failed
      if (res?.meta?.requestStatus === "rejected") {
        showAlert({
          type: "bc-request",
          message:
            "We are submitting your on-boarding\nrequest to Bharat Connect for business…",
          persistent: false,
        });
        throw new Error(
          res?.payload?.message || "Something went wrong. Please retry again.",
        );
      }

      // API success → show second alert immediately
      showAlert({
        type: "bc-identity-verification",
        message:
          "On-boarding request submission successful\nRedirecting you to identity verification page",
      });

      // Navigate after 2 seconds
      setTimeout(() => {
        router.replace("/dashboard/business-consent");
      }, 2000);
    } catch (error: any) {
      // If error → show error alert
      showAlert({
        type: "bc-request",
        message:
          "We are submitting your on-boarding\nrequest to Bharat Connect for business…",
        persistent: false,
      });
      showAlert({
        type: "error",
        message: error.message || "Something went wrong. Please retry again.",
      });
    }
  };

  return (
    <SafeAreaView className="flex-1 flex-row bg-gray-50">
      {/* SIDEBAR */}
      <SafeAreaView
        className={isMobile ? "z-40" : "z-70"}
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: isMobile ? SCREEN_WIDTH * 0 : 250,
          elevation: 20,
        }}
      >
        <Sidebar />
      </SafeAreaView>

      {/* MAIN CONTENT */}
      <Animated.View
        className="flex-1"
        style={{
          transform: isMobile ? [] : [{ translateX: contentOffset }],
          width: isMobile ? "100%" : widthAnim,
        }}
      >
        {/* Header */}
        <SafeAreaView className="absolute top-0 left-0 right-0 z-40">
          <Header />
        </SafeAreaView>

        {/* Scroll Content */}
        <SafeAreaView style={{ flex: 1, paddingTop: 60 }}>
          <ScrollView
            contentContainerStyle={{
              padding: 20,
            }}
            showsVerticalScrollIndicator={true}
          >
            {children}
          </ScrollView>
        </SafeAreaView>
      </Animated.View>
      {/* Bharat Connect Onboard Alert */}
      {businessData?.verified &&
        businessData?.b2b_id === null &&
        easeBuzzId === false && (
          <ConnectBusinessAlert
            visible={visible}
            message={
              "Accept B2B payments directly to your bank\n" +
              "Fetch Bills and link invoices easily\n" +
              "Compliant trusted payment infrastructure"
            }
            onClose={() => {
              setVisible(false);
            }}
            onProceed={() => {
              handleBharatConnectOnboard();
            }}
          />
        )}
    </SafeAreaView>
  );
}
