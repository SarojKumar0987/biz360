import React, { useEffect, useState } from "react";
import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  Platform,
  Linking,
  Image,
  SafeAreaView,
} from "react-native";
import { useRouter } from "expo-router";
import { getBCOnboardURL } from "@/store/slices/bharatCcnnectOnboardSlicee";
import { useAppDispatch } from "@/store/storeRoute";
import { getbusinessId } from "@/utility/siteConfig";
import { useAppAlert } from "@/app/context/AlertContext";
import BharatConnectLoader from "@/components/bharatConnectLoader/BharatConnectLoader";
import bharatConnectLogo from "../../../assets/images/bharat-connect/Bharat_Connect_Primary_Logo.png";
import antworksLogo from "../../../assets/logo/antworks_logo.png";
import ConsentRequired from "./consentComponent/ConsentRequired";
import BharatConnectSuccess from "./consentComponent/BharatConnectSuccess";

// const demoResponse = {
//   status: true,
//   message: "Bharat Connect details fetched successfully.",
//   data: {
//     event: "BUSINESS_KYC_STATUS_UPDATE",
//     easebuzz_id: "devusrs718ca4c449c1c24d6a5482552",
//     consent_url:
//       // "https://sahmati.easebuzz.dev?redirect=93166360-40b8-447d-b1e4-0f6f4f7be16f",
//       "https://example.com",
//     matching_percent: {
//       primary_business_identifier: {
//         document_name: "PAN",
//         match_percentage: 88, //  Change to test eligibility
//       },
//       other_business_identifiers: [
//         {
//           document_name: "GSTIN",
//           match_percentage: 86, //  Change to test eligibility
//         },
//       ],
//     },
//   },
// };

const BusinessConsent = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { showAlert } = useAppAlert();

  const [consentUrl, setConsentUrl] = useState<string | null>(null);
  const [isEligible, setIsEligible] = useState<boolean | null>(null);
  const [hasError, setHasError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const fetchConsentUrl = async () => {
      setLoading(true); // ensure loader starts

      try {
        const businessId = await getbusinessId();

        if (!businessId) {
          setLoading(false);
          return;
        }

        const res: any = await dispatch(getBCOnboardURL(businessId as any));

        console.log("res consnt: ", res);

        // HANDLE REJECTED RESPONSE FIRST
        if (res?.meta?.requestStatus === "rejected") {
          setHasError(true);

          showAlert({
            type: "error",
            message:
              res?.payload?.message ||
              "Failed to fetch consent URL. Please try again.",
            onClose: () => router.push("/dashboard"),
          });

          return;
        }

        // SUCCESS RESPONSE
        const data = res?.payload?.data;
        // const data = demoResponse?.data;

        const consentUrlFromApi = data?.consent_url;

        const primaryMatch =
          data?.matching_percent?.primary_business_identifier
            ?.match_percentage ?? 0;

        const otherIdentifiers =
          data?.matching_percent?.other_business_identifiers ?? [];

        const isPrimaryEligible = primaryMatch >= 85;

        const isOtherEligible = otherIdentifiers.every(
          (item: any) => item.match_percentage >= 85
        );

        // NOT ELIGIBLE
        if (!isPrimaryEligible || !isOtherEligible) {
          setHasError(true);

          showAlert({
            type: "error",
            message:
              "You are not eligible for auto onboarding. Please contact Support Team for manual onboarding.",
            onClose: () => router.push("/dashboard"),
          });

          setIsEligible(false);
          return;
        }

        // ELIGIBLE
        setIsEligible(true);
        setConsentUrl(consentUrlFromApi);

      } catch (error) {
        console.log("Error fetching consent:", error);

        setHasError(true);

        showAlert({
          type: "error",
          message: "Something went wrong. Please try again.",
          onClose: () => router.push("/dashboard"),
        });

      } finally {
        // LOADER STOPS ONLY AFTER API FINISHES
        setLoading(false);
      }
    };

    fetchConsentUrl();
  }, [dispatch]);

  // consent redirect
  const handleConsentRedirect = () => {
    if (!consentUrl) return;

    setRedirecting(true);

    // Open consent page
    setTimeout(() => {
      if (Platform.OS === "web") {
        window.open(consentUrl, "_blank", "noopener,noreferrer");
      } else {
        Linking.openURL(consentUrl);
      }
    }, 800);

    // Show success modal after 1 minute
    setTimeout(() => {
      setRedirecting(false);
      setShowSuccess(true);
      //   showAlert({
      //     type: "bc-success",
      //     message: "Bharat Connect Verification Successful",
      //     onConfirm: () => {
      //       console.log("Bharat Connect");
      //     },
      //     onCancel: () => {
      //       router.replace("/dashboard");
      //     },
      //   });
    }, 6000);
  };

  // While initial checking
  if (loading) {
    return (
      <View style={{
        top: 310,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
      }}>
        <BharatConnectLoader message="Checking eligibility..." />
      </View>
    );
  }

  // While redirecting
  if (redirecting) {
    return (
      <View
        style={{
          top: 310,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999,
        }}
      >
        <BharatConnectLoader
          type="both"
          message="Please wait we are connecting Bharat Connect for business Consent Page…"
        />
      </View>
    );
  }

  // If not eligible, screen will not render (alert already shown)
  if (isEligible === false) {
    return null;
  }
  if (hasError) return null;
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 24,
          paddingVertical: 24,
          justifyContent: "space-between",
        }}
      >
        {/* ===== TOP LOGO ROW ===== */}
        <View className="flex-row justify-between items-center">
          <Image
            source={antworksLogo}
            style={{ width: 120, height: 40 }}
            resizeMode="contain"
          />

          <Image
            source={bharatConnectLogo}
            style={{ width: 120, height: 40 }}
            resizeMode="contain"
          />
        </View>

        {/* ===== CENTER CONTENT ===== */}

        {showSuccess ? (
          <BharatConnectSuccess
            logo={bharatConnectLogo}
            onStart={() => router.replace("/dashboard")}
            onKnowMore={() => Linking.openURL("https://bharatconnect.org")}
          />
        ) : (
          <ConsentRequired onConsentPress={handleConsentRedirect} />
        )}
        {/* Optional Footer Spacer (keeps spacing nice on tall screens) */}
        <View />
      </ScrollView>
    </SafeAreaView>
  );
};

export default BusinessConsent;