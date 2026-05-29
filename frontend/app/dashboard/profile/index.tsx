import OtpVerification from "@/components/otpVerification/OtpVerification";
import {
  sendAdminEmailOtp,
  verifyAdminEmailOtp,
} from "@/store/slices/admin/adminEmailVerifySlice";
import {
  getAdminProfile,
  resetAdminProfileState,
  updateAdminProfile,
} from "@/store/slices/admin/adminProfileSlice";
import { getAdminId, getuserId } from "@/utility/siteConfig";
import { ArrowRight } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import defaultImage from "@/assets/images/default-image/default-pic.png";
import { getUserProfile } from "@/store/slices/getPrimaryUserProfileSlice";

const Profile: React.FC = () => {
  const dispatch = useDispatch<any>();

  /* ================= REDUX STATE ================= */
  const { data, loading, success, error } = useSelector(
    (state: any) => state.adminProfile
  );
  const { profileData } = useSelector(
    (state: any) => state.primaryUserProfile
  );

  const {
    loading: emailLoading,
    verifyOtpData,
    error: emailError,
  } = useSelector((state: any) => state.adminEmailVerify);

  /* ================= LOCAL STATE ================= */
  const [isEdit, setIsEdit] = useState(false);
  const [otpVisible, setOtpVisible] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  const [originalEmail, setOriginalEmail] = useState("");
  const [emailVerified, setEmailVerified] = useState(true);

  /* ================= FETCH PROFILE ================= */
  useEffect(() => {
    const fetchProfile = async () => {
      const USER_ID = await getuserId();
      const ADMIN_ID = await getAdminId();
      if (ADMIN_ID) dispatch(getAdminProfile(ADMIN_ID));
      if (USER_ID) dispatch(getUserProfile(USER_ID as any));
    };
    fetchProfile();
  }, []);

  console.log("profile data: ", profileData);

  /* ================= SET PROFILE ================= */
  useEffect(() => {
    if (data) {
      setProfile(data);
      setOriginalEmail(data.email);
      setEmailVerified(true);
    }
    if (profileData && !data) {
      setProfile(profileData?.user);
      setOriginalEmail(profileData?.user?.email);
      setEmailVerified(true);
    }
  }, [data, profileData]);

  /* ================= UPDATE SUCCESS ================= */
  useEffect(() => {
    if (success) {
      setIsEdit(false);
      dispatch(resetAdminProfileState());
    }
  }, [success]);

  /* ================= OTP VERIFIED ================= */
  useEffect(() => {
    if (verifyOtpData) {
      setEmailVerified(true);
      setOtpVisible(false);
    }
  }, [verifyOtpData]);

  /* ================= HANDLERS ================= */
  const handleChange = (key: string, value: string) => {
    setProfile((prev: any) => {
      const updated = { ...prev, [key]: value };
      if (key === "email" && value !== originalEmail) {
        setEmailVerified(false);
      }
      return updated;
    });
  };

  const handleSendOtp = () => {
    dispatch(sendAdminEmailOtp({ email: profile.email }));
    setOtpVisible(true);
  };

  const handleOtpVerify = (otp: string) => {
    dispatch(verifyAdminEmailOtp({ otp }));
  };

  const handleSave = async () => {
    if (!emailVerified) {
      Alert.alert("Email Verification Required", "Please verify your email");
      return;
    }

    const ADMIN_ID: any = await getAdminId();
    dispatch(
      updateAdminProfile({
        id: ADMIN_ID,
        payload: {
          name: profile.name,
          phone: profile.phone,
          designation: profile.designation,
          department: profile.department,
          email: profile.email,
        },
      })
    );
  };

  /* ================= LOADING ================= */
  if (loading && !profile) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!profile) return null;

  const phoneValue = profile?.phone || profile?.mobile || "";

  return (
    <ScrollView className="flex-1 bg-gray-50 px-4 py-5">
      {/* ================= HEADER ================= */}
      <View className="items-center mb-6">
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            overflow: "hidden",
            marginBottom: 12,
          }}
        >
          <Image
            source={defaultImage}
            style={{ width: "100%", height: "100%" }}
            resizeMode="cover"
          />
        </View>

        {isEdit ? (
          <TextInput
            value={profile.name}
            onChangeText={(v) => handleChange("name", v)}
            className="text-xl font-bold text-center bg-white px-3 py-2 rounded-lg w-full"
          />
        ) : (
          <Text className="text-2xl font-bold text-gray-900">
            {profile.name}
          </Text>
        )}

        <Text className="text-base text-gray-600 capitalize">
          {profile.designation}
        </Text>
        <Text className="text-sm text-gray-500 capitalize">
          {profile.department} · {profile.user_role}
        </Text>
      </View>

      {/* ================= CONTACT CARD ================= */}
      <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm">
        <Text className="text-lg font-semibold mb-4">Contact Information</Text>

        {/* EMAIL */}
        <View className="mb-4">
          <Text className="font-semibold text-gray-700 mb-1">Email</Text>

          {isEdit ? (
            <>
              <TextInput
                value={profile.email}
                onChangeText={(v) => handleChange("email", v)}
                className="bg-gray-100 px-3 py-2 rounded-lg w-full"
              />

              <View className="flex-row justify-end mt-2">
                <TouchableOpacity
                  className={`px-4 py-2 rounded-lg flex-row items-center ${emailVerified ? "bg-green-600" : "bg-blue-600"
                    }`}
                  onPress={
                    emailVerified || emailLoading ? undefined : handleSendOtp
                  }
                >
                  <Text className="text-white font-medium mr-2">
                    {emailVerified
                      ? "Verified ✓"
                      : emailLoading
                        ? "Sending..."
                        : "Verify Email"}
                  </Text>
                  {!emailVerified && !emailLoading && (
                    <ArrowRight size={16} color="#fff" />
                  )}
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <View className="flex-row justify-between items-center">
              <Text className="text-gray-600 flex-1" numberOfLines={1}>
                {profile.email}
              </Text>
              <View className="bg-green-600 px-3 py-1 rounded-full ml-2">
                <Text className="text-white text-xs font-semibold">
                  Verified ✓
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* PHONE */}
        <View className="mb-4">
          <Text className="font-semibold text-gray-700 mb-1">Phone</Text>
          {isEdit ? (
            <TextInput
              value={phoneValue}
              keyboardType="number-pad"
              onChangeText={(v) => handleChange("phone", v)}
              className="bg-gray-100 px-3 py-2 rounded-lg w-full"
            />
          ) : (
            <Text className="text-gray-600">+91 {phoneValue}</Text>
          )}
        </View>

        {/* STATUS */}
        <View>
          <Text className="font-semibold text-gray-700 mb-1">Status</Text>
          <Text
            className={`font-medium capitalize ${profile.status === "active" ? "text-green-600" : "text-red-600"
              }`}
          >
            {profile.status}
          </Text>
        </View>

        {emailError && (
          <Text className="text-red-600 text-sm mt-3">{emailError}</Text>
        )}
      </View>

      {error && <Text className="text-red-600 text-center mb-3">{error}</Text>}

      {/* ================= ACTION BUTTONS ================= */}
      {data && (
        <View className="flex-row gap-3">
          {isEdit ? (
            <>
              <TouchableOpacity
                onPress={handleSave}
                disabled={!emailVerified || loading}
                className={`flex-1 py-3 rounded-xl ${emailVerified ? "bg-green-600" : "bg-gray-400"
                  }`}
              >
                <Text className="text-white text-center font-semibold">
                  {loading ? "Saving..." : "Save Changes"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setIsEdit(false)}
                className="flex-1 bg-gray-300 py-3 rounded-xl"
              >
                <Text className="text-gray-800 text-center font-semibold">
                  Cancel
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              onPress={() => setIsEdit(true)}
              className="flex-1 bg-blue-600 py-3 rounded-xl"
            >
              <Text className="text-white text-center font-semibold">
                Edit Profile
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}


      {/* ================= OTP MODAL ================= */}
      <OtpVerification
        visible={otpVisible}
        onClose={() => setOtpVisible(false)}
        onVerify={handleOtpVerify}
      />
    </ScrollView>
  );
};

export default Profile;
