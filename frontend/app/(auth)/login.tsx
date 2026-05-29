import ScreenLoader from "@/components/custom/ScreenLoader";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import { sendOtp, verifyOtp } from "@/store/slices/authSlice";
import { getBusinessDataByBusinessId } from "@/store/slices/getBusinessDataByBusinessIdSlice";
import { getAllState } from "@/store/slices/getMasterStateSlice";
import { getUserProfile } from "@/store/slices/getPrimaryUserProfileSlice";
import { useAppDispatch, useAppSelector } from "@/store/storeRoute";
import { getuserId } from "@/utility/siteConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { unwrapResult } from "@reduxjs/toolkit";
import { useRouter } from "expo-router";
import { Shield } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useSelector } from "react-redux";
import bizhubLogo from "../../assets/images/bizhub-india-logo.png";
import illustration from "../../assets/images/loginScreen/login_page_img.png";
import { useAppAlert } from "../context/AlertContext";

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const { showAlert } = useAppAlert();
  const { otpId, loading } = useAppSelector((state) => state.auth);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const [mobile, setMobile] = useState("");
  const source = "user_login";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginMode, setLoginMode] = useState<"mobile" | "email">("mobile");
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [otpValues, setOtpValues] = useState(["", "", "", "", "", ""]);
  const [mobileError, setMobileError] = useState<any>("");
  const [resendTimer, setResendTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [showBusinessSelection, setShowBusinessSelection] = useState(false);
  const [businesses, setBusinesses] = useState<any[]>([]);

  const { states } = useSelector((state: any) => state.allState);

  const inputRefs = useRef<(TextInput | null)[]>([]);
  const isNavigatingRef = useRef(false);

  // resend timer logic
  const startResendTimer = () => {
    setCanResend(false);
    setResendTimer(30);

    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleMobileChange = (t: string) => {
    const onlyNums = t.replace(/\D/g, "");
    setMobile(onlyNums);

    if (!onlyNums) return setMobileError("");

    if (!/^[6-9]\d{9}$/.test(onlyNums)) {
      setMobileError("Enter valid 10 digit mobile number");
    } else {
      setMobileError("");
    }
  };

  useEffect(() => {
    if (otpSent) {
      inputRefs.current[0]?.focus();
    }
  }, [otpSent]);

  // ====== Handle Send OTP ======
  const handleSendOtp = async () => {
    if (!mobile) {
      showAlert({
        type: "error",
        message: "Please enter your mobile number",
      });
      return;
    }
    try {
      setIsLoading(true);
      const resultAction = await dispatch(sendOtp({ mobile, source }));

      const data = unwrapResult(resultAction);

      if (data?.status && data?.data) {
        const { otp_id, mobile } = data.data;
        await AsyncStorage.multiSet([["otpId", otp_id]]);
        await AsyncStorage.multiSet([["source", source]]);
        setOtpSent(true);
        startResendTimer();
        showAlert({
          type: "success",
          message: `OTP has been sent to your mobile no. ${mobile}`,
        });
      }
    } catch (err) {
      console.error("Error verifying OTP:", err);
      showAlert({
        type: "error",
        message: "Something went wrong during verification.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // ====== Handle OTP Verification ======
  const handleVerifyOtp = async () => {
    const otp = otpValues.join("");
    if (otp.length !== 6) {
      return showAlert({
        type: "error",
        message: "Please enter a valid 6-digit OTP",
      });
    }

    try {
      setIsLoading(true);

      const resultAction = await dispatch(
        verifyOtp({ otp_id: otpId!, otp_code: otp }),
      );

      const data = unwrapResult(resultAction);

      if (data?.status && data?.data) {
        const { access_token, refresh_token, user_id, businesses } = data.data;
        const isBusinessActive =
          Array.isArray(businesses) && businesses.length > 0;

        await AsyncStorage.multiSet([
          ["authToken", access_token ?? ""],
          ["refreshToken", refresh_token ?? ""],
          ["mobile", mobile ?? ""],
          ["userId", user_id ?? ""],
          ["businesses", JSON.stringify(businesses ?? [])],
          ["isAuthenticated", "true"],
        ]);

        // Fetch and store states before proceeding with OTP verification
        const statesResponse = await dispatch(getAllState());

        if (statesResponse?.meta?.requestStatus === "fulfilled") {
          const states = unwrapResult(statesResponse)?.data || [];
          AsyncStorage.setItem("states", JSON.stringify(states));
        }

        const userId = await getuserId();
        let profile = null;
        if (userId) {
          const profileResult = await dispatch(getUserProfile(user_id as any));
          profile = unwrapResult(profileResult)?.data;
        }

        const user = profile?.user;
        const isMissingBasicProfile =
          !user?.email &&
          !user?.email_verified_at &&
          !user?.name &&
          !user?.user_name;

        const isPendingProfile =
          isMissingBasicProfile && user?.status === "pending";

        const isActiveProfileIncomplete =
          isMissingBasicProfile && user?.status === "active";

        const isCompleteUserDetails =
          !isMissingBasicProfile && user?.status === "active";

        showAlert({
          type: "success",
          message: "OTP verified successfully!",
          onClose: async () => {
            // Any incomplete profile → signup
            if (isPendingProfile) {
              if (isBusinessActive) {
                setBusinesses(businesses || []);
                setShowBusinessSelection(true);
              } else {
                router.replace("/signup");
                await AsyncStorage.setItem(
                  "isProfileIncomplete",
                  JSON.stringify(isPendingProfile),
                );
              }
            } else if (isActiveProfileIncomplete || !isBusinessActive) {
              if (isBusinessActive) {
                setBusinesses(businesses || []);
                setShowBusinessSelection(true);
              } else {
                router.replace("/signup");
                await AsyncStorage.setItem(
                  "isUserActiveProfileIncomplete",
                  JSON.stringify(isActiveProfileIncomplete),
                );
                AsyncStorage.setItem(
                  "isProfileCompleted",
                  JSON.stringify(isCompleteUserDetails),
                );
              }
            } else {
              // Profile complete → business selection
              AsyncStorage.setItem(
                "isProfileCompleted",
                JSON.stringify(isCompleteUserDetails),
              );
              setBusinesses(businesses || []);
              setShowBusinessSelection(true);
            }
          },
        });
      } else {
        showAlert({
          type: "error",
          message: "OTP verification failed. Please try again.",
        });
      }
    } catch (err) {
      console.error("Error verifying OTP:", err);
      showAlert({
        type: "error",
        message: err || "Something went wrong during verification.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBusinessSelect = async (business: any) => {
    if (isNavigatingRef.current) return;
    const { business_id, onboarding_status, business_name } = business;

    const businessData = await dispatch(
      getBusinessDataByBusinessId(business_id),
    );
    const businessDataUnwrapped = unwrapResult(businessData);
    const industry_type = businessDataUnwrapped?.data?.profile?.industry_type;

    if (!business_id || !onboarding_status) {
      showAlert({
        type: "error",
        message: "Something went wrong.",
      });
      return;
    }

    isNavigatingRef.current = true;

    const hasIndustryType =
      industry_type && Array.isArray(industry_type) && industry_type.length > 0;

    // if (states.length !== 0) await AsyncStorage.setItem("states", JSON.stringify(states));

    await AsyncStorage.multiSet([
      ["businessId", business_id],
      ["onboardingStatus", onboarding_status],
      ["hasIndustrySet", JSON.stringify(hasIndustryType)],
      [
        "businessProfileData",
        JSON.stringify(businessDataUnwrapped?.data?.profile || {}),
      ],
    ]);

    showAlert({
      type: "success",
      message: `Selected Business Profile \n ${business_name}`,
      onClose: () => {
        setShowBusinessSelection(false);
        router.replace(
          onboarding_status === "completed" && hasIndustryType
            ? ("/dashboard" as never)
            : ("/signup" as never),
        );
      },
    });
  };

  const handleAnotherBusiness = () => {
    router.replace("/signup");
    AsyncStorage.setItem("onBoardingStatus", "Gstin");
  };

  // ====== OTP Change ======
  const handleOtpChange = (text: string, index: number) => {
    if (!/^\d*$/.test(text)) return; // only numbers
    const newOtp = [...otpValues];
    newOtp[index] = text;
    setOtpValues(newOtp);

    // auto-move to next input if digit entered
    if (text && index < otpValues.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace" && !otpValues[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // ====== Resend OTP ======
  const handleResendOtp = () => {
    dispatch(sendOtp({ mobile, source }));
    setOtpValues(["", "", "", "", "", ""]);
    setOtpSent(true);
    startResendTimer();
    showAlert({
      type: "success",
      message: `OTP has been sent to your mobile no. ${mobile}`,
    });
  };

  return (
    <View className="flex-1">
      <ScreenLoader visible={isLoading} text="Please wait..." />

      <SafeAreaView className="flex-1 bg-white">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            keyboardShouldPersistTaps="handled"
          >
            {isMobile && (
              <TouchableOpacity
                onPress={() => router.replace("/")}
                className="absolute top-4 left-5 z-50"
              >
                <Image
                  source={bizhubLogo}
                  resizeMode="contain"
                  style={{ width: 150, height: 45 }}
                />
              </TouchableOpacity>
            )}

            <View className="flex-1 flex-row ">
              {!isMobile && (
                <View className="w-1/2 bg-gray-50 justify-center items-center p-8">
                  <TouchableOpacity
                    onPress={() => router.replace("/")}
                    className="absolute top-4 left-5 z-50"
                  >
                    <Image
                      source={bizhubLogo}
                      resizeMode="contain"
                      style={{ width: 150, height: 45 }}
                    />
                  </TouchableOpacity>
                  <Text className="text-2xl font-bold text-gray-800 mb-2">
                    Welcome to Biz360 Portal!
                  </Text>
                  <Text className="text-gray-600 text-base mb-8 text-center">
                    First thing first, let's set you up with an account 👋
                  </Text>
                  <Image
                    source={illustration}
                    resizeMode="contain"
                    style={{
                      width: 280,
                      height: 280,
                    }}
                  />
                </View>
              )}
              {/* LEFT: LOGIN / OTP FORM */}
              <View
                className={`flex-1 justify-center items-center p-6 ${
                  isMobile ? "w-full" : "w-1/2"
                }`}
              >
                <View
                  className={`${isMobile ? "w-[95%]" : "w-[80%]"} ${
                    isMobile ? "max-w-4xl" : "max-w-3xl"
                  } bg-white rounded-2xl p-6 border border-gray-100 ${
                    isMobile ? "shadow-2xl" : "shadow-lg"
                  }`}
                  style={{
                    // Optionally add stronger native shadow for iOS/Android
                    shadowColor: "#000",
                    shadowOpacity: isMobile ? 0.3 : 0.15,
                    shadowRadius: isMobile ? 12 : 6,
                    shadowOffset: { width: 0, height: isMobile ? 6 : 3 },
                    elevation: isMobile ? 10 : 4, // Android shadow depth
                  }}
                >
                  {/* LOGIN FORM */}
                  {!otpSent && (
                    <>
                      <Text className="text-2xl font-bold text-center text-gray-800 mb-2">
                        Login or Create an account
                      </Text>
                      <Text className="text-blue-600 text-center mb-4 underline">
                        Instructions for Login or Create an account
                      </Text>

                      {/* Toggle Buttons */}
                      <View className="flex-row bg-gray-100 rounded-xl p-1 mb-6">
                        <TouchableOpacity
                          onPress={() => setLoginMode("mobile")}
                          className={`flex-1 py-3 rounded-xl ${
                            loginMode === "mobile" ? "bg-blue-600" : ""
                          }`}
                        >
                          <Text
                            className={`text-center font-semibold ${
                              loginMode === "mobile"
                                ? "text-white"
                                : "text-gray-600"
                            }`}
                          >
                            With Mobile
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => setLoginMode("email")}
                          className={`flex-1 py-3 rounded-xl ${
                            loginMode === "email" ? "bg-blue-600" : ""
                          }`}
                        >
                          <Text
                            className={`text-center font-semibold ${
                              loginMode === "email"
                                ? "text-white"
                                : "text-gray-600"
                            }`}
                          >
                            Email
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {/* Mobile Form */}
                      {loginMode === "mobile" && (
                        <View className="mb-4">
                          <FormTextInput
                            label="Mobile Number"
                            placeholder="Enter 10 Digit Mobile Number"
                            value={mobile}
                            onChangeText={handleMobileChange}
                            keyboardType="phone-pad"
                            maxLength={10}
                            error={mobileError}
                            returnKeyType="done"
                            onSubmitEditing={() => {
                              if (!mobileError && mobile.length === 10) {
                                handleSendOtp();
                              }
                            }}
                          />

                          {/* {mobileError ? (
                            <Text className="text-red-500 text-sm mt-1">
                              {mobileError}
                            </Text>
                          ) : null} */}
                        </View>
                      )}

                      {/* Email Form */}
                      {loginMode === "email" && (
                        <>
                          <View className="mb-4">
                            <FormTextInput
                              label="Email"
                              placeholder="Enter your email"
                              value={email}
                              onChangeText={setEmail}
                              keyboardType="email-address"
                            />
                          </View>
                          <FormTextInput
                            label="Password"
                            placeholder="Enter password"
                            secureTextEntry={!showPassword}
                            value={password}
                            onChangeText={setPassword}
                          />
                        </>
                      )}

                      <TouchableOpacity
                        disabled={mobileError !== "" || mobile.length !== 10}
                        onPress={
                          loginMode === "mobile"
                            ? handleSendOtp
                            : () => alert("Login with email clicked")
                        }
                        className="bg-blue-600 py-4 rounded-xl mt-2"
                      >
                        <Text className="text-white text-center text-lg font-semibold">
                          {loginMode === "mobile" ? "Send OTP" : "Log In"}
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {/* OTP VERIFICATION SCREEN */}
                  {otpSent && !showBusinessSelection && (
                    <>
                      <Text className="text-2xl font-bold text-center text-gray-800 mb-2">
                        Verify One Time Password
                      </Text>
                      <Text className="text-center text-gray-600 mb-6">
                        OTP is sent to your mobile number {mobile}
                      </Text>

                      <View className="flex-row justify-between mx-auto w-4/5 mb-6">
                        {otpValues.map((val, i) => (
                          <TextInput
                            key={i}
                            ref={(ref) => (inputRefs.current[i] = ref)}
                            className="border border-gray-300 rounded-lg w-10 h-12 text-center text-lg font-bold text-gray-800"
                            keyboardType="number-pad"
                            maxLength={1}
                            value={val}
                            onChangeText={(t) => handleOtpChange(t, i)}
                            onKeyPress={(e) => handleKeyPress(e, i)}
                            returnKeyType="done"
                            selectTextOnFocus
                            selection={{ start: 0, end: 1 }}
                            onLayout={() => {
                              if (otpSent && i === 0) {
                                inputRefs.current[0]?.focus();
                              }
                            }}
                            onSubmitEditing={handleVerifyOtp}
                          />
                        ))}
                      </View>

                      <TouchableOpacity
                        onPress={handleVerifyOtp}
                        className="bg-blue-600 py-4 rounded-xl"
                      >
                        <Text className="text-white text-center text-lg font-semibold">
                          Verify OTP
                        </Text>
                      </TouchableOpacity>
                      {canResend ? (
                        <>
                          <TouchableOpacity
                            onPress={handleResendOtp}
                            className="mt-4"
                          >
                            <Text className="text-center text-gray-600 text-sm">
                              Not getting OTP?{" "}
                              <Text className="text-blue-600 font-semibold">
                                Resend OTP
                              </Text>
                            </Text>
                          </TouchableOpacity>
                        </>
                      ) : (
                        <>
                          <Text className="text-center text-gray-400 text-sm mt-4">
                            Resend OTP in {resendTimer}s
                          </Text>
                        </>
                      )}
                    </>
                  )}
                  {/* BUSINESS SELECTION SCREEN */}
                  {showBusinessSelection && (
                    <>
                      <Text className="text-2xl font-bold text-center text-gray-800 mb-2">
                        Select Your Business
                      </Text>

                      <Text className="text-center text-gray-600 mb-6">
                        Choose the business you want to continue with
                      </Text>

                      {/* Scrollable list */}
                      {businesses.length > 0 ? (
                        <>
                          <ScrollView
                            className="max-h-[300px]"
                            showsVerticalScrollIndicator={false}
                          >
                            {businesses.map((item, index) => {
                              const isLongName =
                                item.business_name?.length > 25;

                              return (
                                <TouchableOpacity
                                  key={item.business_id}
                                  onPress={() => handleBusinessSelect(item)}
                                  className="mb-4"
                                >
                                  <View className="flex-row items-stretch">
                                    {/* Left Number Box */}
                                    <View className="w-16 bg-gray-200 rounded-l-xl justify-center items-center py-4">
                                      <Text className="text-lg font-bold text-gray-700">
                                        {(index + 1)
                                          .toString()
                                          .padStart(2, "0")}
                                      </Text>
                                    </View>

                                    {/* Right Content Box */}
                                    <View className="flex-1 bg-white border border-gray-200 rounded-r-xl px-4 py-4 justify-center">
                                      <Text
                                        numberOfLines={2}
                                        className={`font-semibold text-gray-800 ${
                                          isLongName ? "text-sm" : "text-base"
                                        }`}
                                      >
                                        {item.business_name}
                                      </Text>
                                    </View>
                                  </View>
                                </TouchableOpacity>
                              );
                            })}
                          </ScrollView>
                          {/* Add More Business Line */}
                          <TouchableOpacity
                            onPress={handleAnotherBusiness}
                            className="mt-4 items-center"
                          >
                            <Text className="text-purple-600 font-medium text-base">
                              + Add Another Business
                            </Text>
                          </TouchableOpacity>
                        </>
                      ) : (
                        /* No Business CTA */
                        <View className="items-center mt-6">
                          <Text className="text-gray-500 mb-4 text-center">
                            You haven’t onboarded any business yet.
                          </Text>

                          <TouchableOpacity
                            onPress={() => router.push("/signup")}
                            className="bg-purple-600 px-6 py-3 rounded-xl"
                          >
                            <Text className="text-white font-semibold text-base">
                              Create Your First Business
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </>
                  )}
                </View>
                <View style={styles.securityContainer}>
                  <Shield size={18} color="#6C63FF" />
                  <Text style={styles.securityText}>
                    {" "}
                    Your data is secured with industry-grade best security
                    practices.
                  </Text>
                </View>
                <Text className="text-center text-gray-500 text-xs mt-4">
                  By creating an account, you agree to the{" "}
                  <Text className="text-blue-600 font-semibold cursor-pointer">
                    Terms & Conditions{" "}
                    <Text className="text-gray-500 text-xs cursor-pointer">
                      {" "}
                      and{" "}
                    </Text>{" "}
                    Privacy Policy
                  </Text>
                </Text>
                <Text className="text-center text-gray-500 font-semibold text-xs mt-4">
                  Having trouble in Registration / Login?{" "}
                  <Text className="text-blue-600 font-semibold hover:cursor-pointer">
                    Contact Support
                  </Text>
                </Text>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  securityContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 45,
    paddingHorizontal: 10,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    paddingVertical: 6,
  },
  securityText: {
    fontSize: 12,
    color: "#6B7280", // Tailwind's text-gray-500
    textAlign: "center",
    flexShrink: 1,
  },
});
