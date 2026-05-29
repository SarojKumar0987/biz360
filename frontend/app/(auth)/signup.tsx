import AAJourneyModal from "@/components/onboarding/AAJourneyModal";
import OverviewComponent from "@/components/onboarding/OverviewComponent";
import Step1 from "@/components/onboarding/Step1";
import Step2 from "@/components/onboarding/Step2";
import Step3 from "@/components/onboarding/Step3";
import Step4 from "@/components/onboarding/Step4";
import StepperComponent from "@/components/onboarding/Stepper";
import UpdateGstStep2 from "@/components/onboarding/UpdateGstStep2";
import OtpVerification from "@/components/otpVerification/OtpVerification";
import { useRouter } from "expo-router";
import { ArrowLeft, ArrowRight } from "lucide-react-native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

import illustration from "../../assets/images/loginScreen/login_page_img.png";
import bizhubLogo from "../../assets/images/bizhub-india-logo.png";

import ScreenLoader from "@/components/custom/ScreenLoader";
import TwoFAPinModal from "@/components/onboarding/TwoFAPinModal";
import { aaGenerateUrl } from "@/store/slices/aaGenerateUrlSlice";
import { getBusinessReport } from "@/store/slices/businessReportSlice";
import { postBusinessUserSkip } from "@/store/slices/businessUserSkipSlice";
import { postCallback } from "@/store/slices/callbackSlice";
import { sendEmailOtp, verifyEmailOtp } from "@/store/slices/emailVerifySlice";
import {
  clearInstitutions,
  getAllInstitution,
} from "@/store/slices/getAllInstitutionSlice";
import { getBusinessDataByBusinessId } from "@/store/slices/getBusinessDataByBusinessIdSlice";
import {
  clearUserProfile,
  getUserProfile,
} from "@/store/slices/getPrimaryUserProfileSlice";
import { gstOnboard } from "@/store/slices/gstOnboardSlice";
import { getGSTStoreProfile } from "@/store/slices/gstStoreProfileSlice";
import { updateIndustryProfile } from "@/store/slices/industryProfileSlice";
import { enableTwoFA } from "@/store/slices/twoFaEnabledSlice";
import { uploadProofs } from "@/store/slices/uploadProofsSlice";
import { userRegister } from "@/store/slices/userRegisterSlice";
import { verifyAccount } from "@/store/slices/verifyAccountSlice";
import { formatDate } from "@/utility/formatDate";
import {
  getaaRequestId,
  getbusinessId,
  getBusinessIndustryStatus,
  getisUserActiveProfileIncompleteStatus,
  getisUserProfileCompleteStatus,
  getMobileNumber,
  getOnboardingStatus,
  getuserId,
  storage
} from "@/utility/siteConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch, useSelector } from "react-redux";
import { useAppAlert } from "../context/AlertContext";

const MemoLogo = React.memo(({ onPress }: { onPress: () => void }) => (
  <TouchableOpacity onPress={onPress} className="absolute top-6 left-6">
    <Image
      source={bizhubLogo}
      resizeMode="contain"
      style={{ width: 150, height: 45 }}
    />
  </TouchableOpacity>
));

const LeftPanel = React.memo(
  ({ isMobile, onHome }: { isMobile: boolean; onHome: () => void }) => {
    if (isMobile) return null;

    return (
      <View className="w-1/2 bg-gray-50 justify-center items-center p-12">
        <MemoLogo onPress={onHome} />

        <Text className="text-3xl font-bold text-gray-800 mb-3">
          Welcome to Biz Hub India!
        </Text>

        <Text className="text-gray-500 text-base mb-10 text-center">
          First thing first, let set you up with an account 👋
        </Text>

        <Image
          source={illustration}
          resizeMode="contain"
          style={{ width: 350, height: 350 }}
        />
      </View>
    );
  },
);

export default function SignupScreen() {
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  // refs
  const step1Ref = useRef<any>(null);
  const step3Ref = useRef<any>(null);
  const step4Ref = useRef<any>(null);
  const updateGstRef = useRef<any>(null);
  const uploadDocRef = useRef<any>(null);
  const idsRef = useRef({});

  const SCREENS = {
    OVERVIEW: 0,
    PRIMARY: 1,
    GST: 2,
    BANK: 3,
    INDUSTRY: 4,
    // PREFERENCE: 5,
  } as const;

  // local state
  const [otpVisible, setOtpVisible] = useState(false);
  const [screenView, setScreenView] = useState<number>(SCREENS.OVERVIEW);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [gstInput, setGstInput] = useState("");
  const [gstData, setGstData] = useState<any | null>(null);
  const [gstBankMobile, setGstBankMobile] = useState<any | null>(null);
  const [loadingGST, setLoadingGST] = useState(false);
  const [soUpdateGst, setSoUpdateGst] = useState(false);
  const [selectedAA, setSelectedAA] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [showAAModal, setShowAAModal] = useState(false);
  const [bankStatus, setBankStatus] = useState<
    "pending" | "success" | "failed"
  >("pending");
  const [fetchedGst, setFetchedGst] = useState<any>({});
  const [enable2Fa, setEnable2Fa] = useState<boolean>(false);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [emailVerifyError, setEmailVerifyError] = useState("");
  const [businessMobile, setBusinessMobile] = useState<string>("");
  const [primaryProfileLoader, setPrimaryProfileLoader] = useState<boolean>(false);
  const [fetchAAReportMessage, setfetchAAReportMessage] = useState<string>("");

  // redux selectors
  const { profileData } = useSelector((state: any) => state.primaryUserProfile);

  const { loading, verifyData, error } = useSelector(
    (state: any) => state.verifyAccount,
  );
  const { gstData: gstDetails } = useSelector(
    (state: any) => state.gstOnboard || {},
  );
  const { data: aaData } = useSelector(
    (state: any) => state.aaGenerateUrl || {},
  );
  const { profile: businessData } = useSelector(
    (state: any) => state.businessDataByBusinessId,
  );
  const { institutions } = useSelector((state: any) => state.getAllInstitution);
  const { loading: bankDataLoading, data: aaBankData } = useSelector(
    (state: any) => state.businessReport,
  );
  const aaUrlRef = useRef<string>("");
  const alertShownRef = useRef(false);

  useEffect(() => {
    if (aaData?.url) aaUrlRef.current = aaData.url;
  }, [aaData]);

  const { userId }: any = idsRef.current;

  useEffect(() => {
    (async () => {
      idsRef.current = {
        userId: await getuserId(),
      };
    })();
  }, []);

  // Basic constants
  const steps = useMemo(
    () => [
      "Primary Business User",
      "GST Onboarding",
      "Verify Banking Details",
      "Business Verified",
    ],
    [],
  );

  const fetchBusinessData = async () => {
    const businessId = await getbusinessId();
    dispatch(getBusinessDataByBusinessId(businessId));
  };

  React.useEffect(() => {
    fetchBusinessData();
    dispatch(getAllInstitution());

    return () => dispatch(clearInstitutions());
  }, [dispatch]);

  useEffect(() => {
    const fetchPrimaryUser = async () => {
      const userId = await getuserId();
      if (userId) {
        dispatch(getUserProfile(userId as any));
      }
      return () => dispatch(clearUserProfile());
    };
    fetchPrimaryUser();
  }, [dispatch]);

  useEffect(() => {
    (async () => {
      const mobile = await getMobileNumber();
      if (mobile) setGstBankMobile(mobile);
    })();
  }, []);

  React.useEffect(() => {
    if (businessData?.bank_linked_mobile) {
      setBusinessMobile(businessData?.bank_linked_mobile?.toString());
    }
  }, [businessData]);

  // when user profile is incomplete
  const showProfileIncompleteAlert = async () => {
    const profileActiveButIncompleteDetails: any =
      await getisUserActiveProfileIncompleteStatus();
    if (profileActiveButIncompleteDetails === "true") {
      showAlert({
        type: "info",
        message:
          "User Profile Details Incomplete.\nPlease update your details.",
        onClose: () => {
          setScreenView(1);
        },
      });
      return true;
    }
    return false;
  };

  const showBankRetryAlert = (statusFailed: any) => {
    if (statusFailed && !alertShownRef.current) {
      showAlert({
        type: "response-error",
        message: "Unable to Fetch Banking Details.",
        confirmText: "Edit Details",
        cancelText: "Cancel",
        onConfirm: async () => {
          setScreenView(3);
          setBankStatus("pending");
          await AsyncStorage.removeItem("aaRequestId");
        }
      });
      return true;
    }
    return false;
  }

  useEffect(() => {
    (async () => {
      //  Normal onboarding flow
      const status = await getOnboardingStatus();
      const isUserProfileComplete = await getisUserProfileCompleteStatus();
      const isBusinessIndustrySet: any = await getBusinessIndustryStatus();
      const businessId = await getbusinessId();
      if (businessId === null) {
        const blocked = await showProfileIncompleteAlert();
        if (blocked) return;
      }

      if (businessId === null && isUserProfileComplete === "true") {
        setScreenView(2);
        return;
      }

      if (status === "Gstin") {
        setScreenView(3);
        return;
      }

      if (status === "AA" && aaBankData?.data?.fetch_status === "success") {
        setScreenView(3);
        setBankStatus("success");
        return;
      }

      if (status === "AA" && aaBankData?.data?.fetch_status === "failed") {
        const statusFailed = aaBankData?.data?.fetch_status === "failed";
        if (statusFailed) showBankRetryAlert(statusFailed);
        return;
      }

      if (status === "AA" || status === "bank_linking") {
        setScreenView(4);
        setBankStatus("success");
        return;
      }

      if(status === "completed" && isBusinessIndustrySet !== true) {
        setScreenView(4);
        return;
      }
    })();
  }, [businessData, aaBankData]);

  React.useEffect(() => {
    const verified = Boolean(profileData?.user?.email_verified_at);
    setEmailVerified(verified);
  }, [profileData]);

  const formatGstProfile = (gst: any) => ({
    trade_name: gst?.trade_name || "N/A",
    legal_name: gst?.legal_name || "N/A",
    business_type: gst?.business_type || [],
    registration_date: gst?.registration_date
      ? formatDate(gst.registration_date, "DD-MM-YYYY")
      : "N/A",
    entity_type: gst?.constitution_type || "N/A",
    status: gst?.status || "N/A",
    registered_address: gst?.registered_address || "N/A",
  });

  useEffect(() => {
    if (!fetchedGst?.gst) return;
    const gst = fetchedGst?.gst || {};
    if (gst?.gst_id) storage.setGstId(gst?.gst_id);
    setGstData(formatGstProfile(fetchedGst.gst));
  }, [fetchedGst]);

  // ---------- HELPERS & HANDLERS ----------
  const handleOtpVerify = useCallback(
    async (enteredOtp: string) => {
      const payload = { otp: enteredOtp };
      const res: any = await dispatch(verifyEmailOtp(payload));
      if (res.meta.requestStatus === "fulfilled") {
        setOtpVisible(false);
        setEmailVerified(true);
        showAlert({
          type: "success",
          message: "E-mail verification is successful.",
        });
      } else {
        setEmailVerifyError(res?.payload || "Please enter a valid OTP");
        setTimeout(() => {
          setEmailVerifyError("");
        }, 3000);
      }
      return { success: true };
    },
    [dispatch, showAlert],
  );

  const handleSendOtpOnEmail = useCallback(() => {
    const obj = step1Ref.current?.getFormData();
    const email = obj?.email;
    if (!email)
      return showAlert({ type: "error", message: "Please enter email first" });
    setEmailLoading(true);
    dispatch(sendEmailOtp({ email })).then((res: any) => {
      setEmailLoading(false);
      if (res?.meta?.requestStatus === "fulfilled") {
        if (res?.payload?.message === "Email already verified.") {
          setEmailVerified(emailVerified);
          showAlert({
            type: "success",
            message: res?.payload?.message || "Email already verified.",
          });
          return;
        }
        setOtpVisible(true);
      } else {
        showAlert({
          type: "error",
          message: res?.payload,
        });
        return;
      }
    });
  }, [dispatch, showAlert]);

  const handleRegister = useCallback(() => {
    if (!step1Ref.current?.validateStep1()) return;
    const payload = step1Ref.current.getFormData();
    setPrimaryProfileLoader(true);
    dispatch(userRegister(payload)).then((res: any) => {
      if (res?.meta?.requestStatus === "rejected") {
        setPrimaryProfileLoader(false);
        showAlert({
          type: "error",
          message: res?.payload || "Something went wrong.",
        });
        return;
      }
      if (res?.meta?.requestStatus === "fulfilled") {
        setPrimaryProfileLoader(false);
        showAlert({
          type: "success",
          message: `Primary user on-boarded\nUser Name - ${payload.user_name}`,
          onClose: () => {
            setScreenView(2);
            AsyncStorage.setItem("isProfileCompleted", "true");
          },
        });
      }
    });
  }, [dispatch, showAlert]);

  const handleClearGST = useCallback(() => {
    setGstInput("");
    setGstData(null);
    setLoadingGST(false);
    showAlert({
      type: "info",
      message:
        "Please re-enter your GSTIN to fetch the correct business details.",
    });
  }, [showAlert]);

  const handleGSTAlertShow = useCallback(() => {
    if (!gstInput.trim()) return;
    setLoadingGST(true);
    showAlert({
      type: "proceed",
      message:
        "Enter your exact and active GSTIN, as your business name, PAN, and address will be auto-verified from the GST system.\nProvide the mobile number registered with your business bank account, as this will be used by RBI approved account aggregator, will send the OTP for bank verification only to this number.\nIf your business profile is not verified through the GST system and the Account Aggregator framework, your profile will remain incomplete and may get automatically disabled within 30 days.",
      onProceed: () => handleFetchGST(),
      onCancel: () => handleClearGST(),
      checkBoxText:
        "I confirm that the GSTIN and bank-linked mobile number provide are acccurate and belong to my business.",
    });
  }, [gstInput, handleClearGST]);

  const handleFetchGST = useCallback(async () => {
    const obj = {
      gstin: gstInput.toUpperCase(),
      ...(userId ? { user_id: userId } : {}),
    };
    const res: any = await dispatch(gstOnboard(obj));
    if (res.meta.requestStatus === "fulfilled") {
      console.log("res: ", res);
      await AsyncStorage.multiSet([
        ["gstId", res?.payload?.data?.gst_id || ""],
      ]);
      setFetchedGst(res.payload?.data);
      setSoUpdateGst(true);
      setLoadingGST(false);
    } else {
      showAlert({
        type: "error",
        message: res.payload || "Please fetch your GST",
      });
      setLoadingGST(false);
    }
  }, [dispatch, gstInput, showAlert]);

  const handleGSTDataProceed = useCallback(async () => {
    const result = await updateGstRef.current?.validateStep2();

    if (!result?.isValid) {
      showAlert({
        type: "error",
        message: result?.message || "Please correct the highlighted fields.",
      });
      return;
    }

    const data = updateGstRef.current?.getFormData();
    const payload = {
      gstin: data.gstin,
      email: data.businessEmail || "",
      mobile: data.businessMobile || "",
      primary_address: {
        address_line_1: data.add1 || "",
        address_line_2: data.add2 || "",
        address_line_3: data.add3 || "",
        state: data.state || "",
        city: data.city || "",
        pin_code: data.pincode || "",
      },
    };
    setLoadingGST(true);
    const res: any = await dispatch(getGSTStoreProfile(payload));
    if (res?.meta?.requestStatus === "rejected") {
      setLoadingGST(false);
      showAlert({ type: "error", message: res?.payload?.message });
      return;
    }
    if (res?.meta?.requestStatus === "fulfilled") {
      setLoadingGST(false);
      showAlert({
        type: "success",
        message: res?.payload?.message || "GST data stored successfully",
        onClose: () => {
          setScreenView(3);
          AsyncStorage.setItem("onboardingStatus", "Gstin");
          AsyncStorage.removeItem("isProfileCompleted");
        },
      });
      const newBusinessId = res?.payload?.data?.business_profile_id;
      storage.setBusinessId(newBusinessId);
      if (newBusinessId) {
        const newBusinessData: any = await dispatch(
          getBusinessDataByBusinessId(newBusinessId),
        );
        console.log("business dataaaaa: ", newBusinessData);
        if (newBusinessData?.meta?.requestStatus === "fulfilled") {
          const businessMobile =
            newBusinessData?.payload?.data?.profile?.bank_linked_mobile?.toString();
          setBusinessMobile(businessMobile);
        }
      }
    }
  }, [dispatch, showAlert]);

  const handleExploreDashboard = () => {
    router.replace("/dashboard");
  };

  useEffect(() => {
    const checkAAStatus = async () => {
      const fromAA = sessionStorage.getItem("AA_REDIRECT");
      if (!fromAA) return;

      sessionStorage.removeItem("AA_REDIRECT");

      const businessId: any = await getbusinessId();
      const aaRequestId: any = await getaaRequestId();
      if (!businessId || !aaRequestId) return;

      const payload = {
        request_id: aaRequestId,
      };
      const res: any = await dispatch(
        postCallback({
          id: businessId,
          payload: payload,
        }),
      );
      if (res?.meta?.requestStatus === "rejected") {
        showAlert({
          type: "error",
          message:
            "Banking Data NOT RECEIVED From Account Aggregator n\ Please try again or upload documents manually.",
        });
        return;
      }
      console.log("aa res: ", res);
      if (res?.meta?.requestStatus === "fulfilled") {
        if (res.payload?.status === true) {
          await handleBusinessReport();
          AsyncStorage.removeItem("aaRequestId");
          setBankStatus("success");
          // setScreenView(4);

          showAlert({
            type: "success",
            message: fetchAAReportMessage || "Banking Data Received From Account Aggregator",
          });
        }
      }
    };
    checkAAStatus();
  }, []);

  const handleUploadDoc = async () => {
    const valid = await uploadDocRef.current.validateUploadDocs();
    const businessId: any = await getbusinessId();
    if (!valid) return;
    const docs = uploadDocRef.current.getUploadDocsData();
    const obj = {
      business_id: businessId,
      gst_proof: docs.gstFile,
      account_proof: docs.bankStatement,
      remarks: docs.remarks,
    };
    const res: any = await dispatch(uploadProofs(obj));
    console.log("upload res: ", res);
    if (res.meta.requestStatus === "fulfilled") {
      showAlert({
        type: "success",
        message:
          "Upload Successful, We will Contact with You Soon \n Explore Dashboard",
        onConfirm: () => handleExploreDashboard(),
      });
    } else {
      showAlert({
        type: "error",
        message: res?.payload?.message || "AA initialization failed",
      });
    }
  };

  const handleOpenAA = useCallback(async () => {
    if (bankStatus === "failed") {
      handleUploadDoc();
    } else {
      if (!step3Ref.current?.validateStep3()) return;
      const data = step3Ref.current.getFormData();
      const businessId: any = await getbusinessId();

      const payload = {
        business_id: businessId,
        aa_name: data?.aa_provider,
        phone: data?.mobile,
        institution_id: String(data?.bank_id),
        return_url: "https://uat.bizhubindia.com/signup",
        // return_url: "http://localhost:8081/signup",
      };

      const res: any = await dispatch(aaGenerateUrl(payload));
      if (res.meta.requestStatus === "fulfilled") {
        const url = res.payload?.data?.url;
        if (!url) return;
        storage.setReportId(res.payload.data?.report_id);
        storage.setAARequestId(res.payload.data?.request_id);
        storage.setOnboardingStatus("AA");
        // WEB → open directly
        if (Platform.OS === "web") {
          sessionStorage.setItem("AA_REDIRECT", "1");
          window.location.href = url;
          // setShowAAModal(true);
          return;
        }
        setShowAAModal(true);
      } else {
        showAlert({
          type: "error",
          message: res.payload || "AA initialization failed",
        });
      }
    }
  }, [dispatch, showAlert]);

  const handleBusinessReport = useCallback(async () => {
    const businessId: any = await getbusinessId();
    const res: any = await dispatch(getBusinessReport(businessId));
    if (res.meta.requestStatus === "fulfilled") {
      console.log("Business Report Response:", res);
      setfetchAAReportMessage(res.payload?.message);
    } else {
      console.log("Error:", res.payload);
    }
  }, [dispatch]);

  useEffect(() => {
    handleBusinessReport();
  }, []);

  useEffect(() => {
    if (Platform.OS === "web") return;
    if (!showAAModal) return;
    let isActive = true;
    let interval: NodeJS.Timeout;
    const startPolling = async () => {
      const businessId: any = await getbusinessId();
      interval = setInterval(async () => {
        if (!isActive) return;

        const res: any = await dispatch(postCallback(businessId));
        if (res.meta.requestStatus !== "fulfilled") return;

        const status = res.payload?.data?.status;
        if (status === null) return;

        clearInterval(interval);
        isActive = false;
        setShowAAModal(false);

        if (status === "Success") {
          await handleBusinessReport();
          setBankStatus("success");
          showAlert({
            type: "success",
            message: fetchAAReportMessage || "Banking Data Received From Account Aggregator",
            onClose: () => setBankStatus("success"),
          });
        } else {
          showAlert({
            type: "error",
            message: "Unable to Fetch Banking Details",
          });
        }
      }, 4000);
    };

    startPolling();

    return () => {
      isActive = false;
      if (interval) clearInterval(interval);
    };
  }, [showAAModal, dispatch, handleBusinessReport, showAlert]);

  const handleUserSkip = useCallback(async () => {
    const res: any = await dispatch(postBusinessUserSkip(userId));
    const userName = profileData?.user?.user_name;
    if (res.meta.requestStatus === "fulfilled") {
      if (screenView >= 4) {
        router.replace("/dashboard");
        showAlert({
          type: "success",
          message: `User onboarded successfully\nUser Name - ${userName}`,
        });
        return;
      }
      setScreenView((s) => s + 1);
    } else {
      console.log("Error:", res.payload);
    }
  }, [dispatch, profileData, router, screenView, showAlert]);

  const handleSkip = useCallback(() => {
    if (screenView === 1) {
      showAlert({
        type: "skipped",
        skipTitle: "Primary User Registration Skipped",
        onConfirm: handleUserSkip,
        onclose: () => { },
      });
      setEmailVerified(emailVerified);
    } else if (screenView === 3 && bankStatus === "failed") {
      setScreenView(3);
    }
  }, [handleUserSkip, showAlert, screenView]);

  const handleUpload = () => {
    setBankStatus("failed");
  };

  const handleBack = useCallback(() => {
    if (screenView === 0) return;

    // If leaving bank verification step
    if (screenView === 3 && bankStatus === "success") {
      setBankStatus("pending");
    }

    setScreenView(3);
  }, [screenView, bankStatus]);

  const isBankStepValid = useMemo(
    () => /^[6-9]\d{9}$/.test(businessMobile) && selectedAA !== null && consent,
    [businessMobile, selectedAA, consent],
  );

  const handleNext = useCallback(async () => {
    const status = await getOnboardingStatus();
    if (screenView === 0) return setScreenView(1);

    if (screenView === 1) {
      if (!emailVerified)
        return showAlert({
          type: "error",
          message: "Please verify your email first.",
        });
      return setScreenView(2);
    }

    if (screenView === 2) {
      if (!gstData)
        return showAlert({
          type: "error",
          message: "Please fetch GST details first.",
        });
      return setScreenView(3);
    }
    // if (screenView === 3 && bankStatus === "pending" && status === "AA") {
    //   setBankStatus("success");
    //   return showAlert({
    //       type: "info",
    //       message: "Please proceed to veryfy your business n\ With Business Linked Bank Account.",
    //     });
    // }

    setScreenView(screenView + 1);
  }, [emailVerified, gstData, screenView, showAlert]);

  const handleVerifyBankingDetails = useCallback(async () => {
    const data = step3Ref.current?.getFormData();
    const businessId: any = await getbusinessId();
    const fullAccNo = data?.fullAccNo;
    const isMatchedAccNo = data?.isMatched;
    const obj = {
      business_id: businessId,
      account_no_full: fullAccNo,
    };
    const res: any = await dispatch(verifyAccount(obj));
    console.log("bank verify res: ", res);
    if (res.meta.requestStatus === "fulfilled" && res.payload?.data) {
      showAlert({
        type: "success",
        message: `Business Verification successful.\nAccount No: ${fullAccNo}`,
        onClose: () => setScreenView(4),
      });
    } else {
      if (res?.meta?.requestStatus === "rejected") {
        if (res.payload === "Profile & Bank Verification Failed.") {
          showAlert({
            type: "upload",
            message: res?.payload || "Failed to fetch GST",
            onConfirm: () => handleUpload(),
          });
        } else {
          showAlert({
            type: "response-error",
            message: res?.payload || "Unable to Fetch Banking Details.",
            confirmText: "Edit Details",
            cancelText: "Cancel",
            onConfirm: async () => {
              setScreenView(3);
              setBankStatus("pending");
              await AsyncStorage.removeItem("aaRequestId");
            }
          });
        }
      }
    }
  }, [showAlert]);

  const handleSubmitStep4 = async () => {
    if (!step4Ref.current?.validateStep4()) return;
    const data = step4Ref.current.getFormData();
    const businessId: any = await getbusinessId();
    const obj = {
      business_id: businessId,
      industry_type: data.industry_type,
      business_logo: data.logo,
    };

    const res: any = await dispatch(updateIndustryProfile(obj));
    if (res.meta.requestStatus === "fulfilled" && res.payload?.data) {
      setTimeout(() => {
        showAlert({
          type: "success",
          message: res?.payload?.message || "Success to fetch",
          onClose: () => setEnable2Fa(true),
        });
      }, 1000);
    } else {
      showAlert({
        type: "error",
        message: res?.payload || "Failed to fetch",
      });
    }
  };

  const handleCreatePin = async () => {
    if (pin.length !== 6 || pin !== confirmPin) {
      showAlert({
        type: "error",
        message: "PIN must be 6 digits and should match",
      });
      return;
    }

    const businessId: any = await getbusinessId();
    const obj = {
      business_id: businessId,
      is_enabled_2fa: true,
      pin_hash: pin,
    };

    const res: any = await dispatch(enableTwoFA(obj));

    if (res.meta.requestStatus === "fulfilled") {
      const successMessage =
        typeof res?.payload?.message === "string"
          ? res.payload.message
          : "2FA Enabled Successfully";

      setTimeout(() => {
        showAlert({
          type: "success",
          message: successMessage,
          onClose: () => router.replace("/dashboard"),
        });
      }, 1000);

      setPin("");
      setConfirmPin("");
    } else {
      const errorMessage =
        typeof res?.payload?.message === "string"
          ? res.payload.message
          : "Failed to enable 2FA";

      showAlert({
        type: "error",
        message: errorMessage,
      });
    }
  };

  const handleSkipPin = () => {
    showAlert({
      type: "info",
      message: "You can enable 2FA later from settings.",
      onClose: () => router.replace("/dashboard"),
    });
  };

  // ---------- UI pieces ----------

  const HeaderArea = () => (
    <View className="mt-14 mb-4" style={{ height: 60 }}>
      <View className="flex-row justify-between items-center w-full h-full">
        {screenView > 0 && screenView < 5 ? (
          <StepperComponent currentStep={screenView - 1} steps={steps} />
        ) : (
          <View style={{ width: 250, height: "100%" }} />
        )}
        {(screenView === 3 && bankStatus === "success") && (
          <TouchableOpacity
            onPress={handleBack}
            className="flex-row items-center bg-gray-200 px-4 py-2 rounded-full"
          >
            <ArrowLeft size={18} color="#6B7280" />
            <Text className="text-gray-600 ml-2 text-base font-medium">
              Back
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const FooterRow = () => {
    if (screenView === 2 && soUpdateGst) {
      return (
        <View className="flex-row justify-between items-center mt-4">
          {/* LEFT BUTTON → Not willing to Register */}
          <TouchableOpacity
            onPress={() => setSoUpdateGst(false)}
            className="px-5 py-3 rounded-lg bg-gray-300"
          >
            <Text className="text-gray-800 font-semibold text-base">
              Not willing to Register
            </Text>
          </TouchableOpacity>

          {/* RIGHT BUTTON → Proceed & Verify Bank */}
          <TouchableOpacity
            onPress={handleGSTDataProceed}
            className="px-6 py-3 rounded-lg bg-blue-600 flex-row items-center"
          >
            <Text className="text-white font-semibold text-base">
              Proceed & Verify Bank
            </Text>
            <ArrowRight size={18} color="#fff" className="ml-2" />
          </TouchableOpacity>
        </View>
      );
    }

    const { label, action } = (() => {
      if (screenView === 0)
        return { label: "Proceed", action: () => setScreenView(1) };
      if (screenView === 1) {
        if (
          (emailVerified && profileData?.user?.status === "pending") ||
          (profileData?.user?.status === "active" &&
            (!profileData?.user?.name || !profileData?.user?.user_name))
        )
          return { label: "Register", action: handleRegister };
        if (emailVerified) return { label: "Next", action: handleNext };
        return { label: "Next", action: handleNext };
      }
      if (screenView === 2) return { label: "Next", action: handleNext };
      if (screenView === 3) {
        if (bankStatus === "success")
          return {
            label: "Verify Banking Details",
            action: handleVerifyBankingDetails,
          };
        if (bankStatus === "failed")
          return { label: "Submit", action: handleOpenAA };
        return { label: "Proceed", action: handleOpenAA };
      }
      if (screenView === 4)
        return {
          label: "Submit & Set Pin",
          action: () => handleSubmitStep4(),
        };
      if (screenView === 5)
        return {
          label: "Submit",
          action: () => console.log("SUBMIT PREFERENCES"),
        };
      return { label: "Finish", action: () => console.log("Finish") };
    })();

    return (
      <View className="flex-row justify-between items-center mt-4">
        {screenView > 0 &&
          screenView !== 2 &&
          bankStatus !== "success" &&
          screenView !== 3 ? (
          <TouchableOpacity onPress={handleSkip}>
            <Text className="text-gray-400 text-base">Skip</Text>
          </TouchableOpacity>
        ) : (
          <View />
        )}

        {screenView !== 2 && (
          <TouchableOpacity
            disabled={screenView === 3 && !isBankStepValid && bankStatus !== "success" && bankStatus !== "failed"}
            onPress={action}
            className={`px-6 py-3 rounded-lg flex-row items-center ${screenView === 3 &&
              !isBankStepValid && bankStatus !== "success"
              && bankStatus !== "failed"
              ? "bg-gray-400"
              : "bg-blue-600"
              }`}
          >
            <Text className="text-white font-semibold text-base">{label}</Text>
            <ArrowRight size={18} color="#fff" className="ml-2" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  // ---------- Render step content ----------

  const renderStepContent = () => {
    switch (screenView) {
      case 1:
        return (
          <Step1
            ref={step1Ref}
            onNext={() => setScreenView(2)}
            onVerifyEmail={handleSendOtpOnEmail}
            onEmailVerified={() => setEmailVerified(emailVerified)}
            emailVerified={emailVerified}
            emailLoading={emailLoading}
            profileData={profileData}
          />
        );
      case 2:
        return (
          <Step2
            gstInput={gstInput}
            onChangeGst={setGstInput}
            loading={loadingGST}
            gstData={gstData}
            onFetchGst={handleGSTAlertShow}
            bankMobile={gstBankMobile}
            onChangeBankMobile={setGstBankMobile}
          />
        );
      case 3:
        return (
          <Step3
            ref={step3Ref}
            mobile={businessMobile}
            onChangeMobile={setBusinessMobile}
            selectedAA={selectedAA}
            onSelectAA={setSelectedAA}
            consent={consent}
            onToggleConsent={() => setConsent((c) => !c)}
            bankStatus={bankStatus}
            uploadDocRef={uploadDocRef}
            institutionData={institutions}
            bankData={aaBankData}
            bankDataLoading={bankDataLoading}
          />
        );
      case 4:
        return (
          <Step4
            ref={step4Ref}
            onLearnMore={() => console.log("Learn More")}
            onSubmitStep={(v) => console.log("SubmitStep4", v)}
          />
        );
      // case 5:
      //   return <AddBusinessPreference />;
      default:
        return null;
    }
  };

  // ---------- Main render ----------
  return (
    <View className="flex-1">
      <ScreenLoader
        visible={emailLoading || loadingGST || primaryProfileLoader}
        text="Please wait..."
      />
      <SafeAreaView className="flex-1 bg-white">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <View
            className="flex-1 flex-row w-full bg-white"
            style={isMobile ? { flexDirection: "column" } : undefined}
          >
            {!isMobile && (
              <LeftPanel
                isMobile={isMobile}
                onHome={() => router.replace("/")}
              />
            )}

            {/* Right / Main column */}
            <View
              className={`flex-1 ${isMobile ? "w-full p-6 mt-10" : "w-1/2 p-12 pl-20"
                }`}
            >
              {/* Mobile top logo */}
              {isMobile && <MemoLogo onPress={() => router.replace("/")} />}

              {/* Steps area */}
              {screenView > 0 ? (
                <View className="flex-1">
                  <HeaderArea />
                  <ScrollView
                    className="flex-1"
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{
                      paddingBottom: 80,
                      overflow: "visible",
                    }}
                  >
                    {soUpdateGst && screenView === 2 ? (
                      <UpdateGstStep2
                        ref={updateGstRef}
                        gstData={gstDetails}
                        bankMobile={gstBankMobile}
                        onChangeBankMobile={setGstBankMobile}
                      />
                    ) : (
                      renderStepContent()
                    )}
                  </ScrollView>

                  <FooterRow />
                </View>
              ) : (
                <View className="flex-1 justify-between">
                  <OverviewComponent onProceed={() => setScreenView(1)} />
                  <FooterRow />
                </View>
              )}
            </View>
          </View>

          {/* Modals */}
          <OtpVerification
            visible={otpVisible}
            onClose={() => setOtpVisible(false)}
            onVerify={handleOtpVerify}
            errorMessage={emailVerifyError}
          />
          {showAAModal && (
            <AAJourneyModal
              url={aaUrlRef.current}
              onClose={() => setShowAAModal(false)}
              onFail={() => {
                setShowAAModal(false);
                setBankStatus("failed");
              }}
            />
          )}
          {enable2Fa && (
            <TwoFAPinModal
              visible={enable2Fa}
              pin={pin}
              confirmPin={confirmPin}
              onChangePin={setPin}
              onChangeConfirmPin={setConfirmPin}
              onCreatePin={() => {
                handleCreatePin();
                setEnable2Fa(false);
              }}
              onSkip={() => {
                handleSkipPin();
                setEnable2Fa(false);
              }}
              onClose={() => setEnable2Fa(false)}
            />
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
