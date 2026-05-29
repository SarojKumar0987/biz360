import { getMobileNumber } from "@/utility/siteConfig";
import { ArrowRight } from "lucide-react-native";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from "react";
import { Text, TouchableOpacity, View } from "react-native";
import FormTextInput from "../formsComponents/FormTextInput";

interface Step1Props {
  onNext: () => void;
  onVerifyEmail: () => void;
  onEmailVerified: () => void;
  emailVerified: boolean;
  emailLoading: boolean;
  profileData?: any;
}

const Step1 = forwardRef(
  (
    { onVerifyEmail, emailVerified, emailLoading, profileData }: Step1Props,
    ref
  ) => {
    // ------------ FORM STATE -------------
    const [fullName, setFullName] = useState("");
    const [mobile, setMobile] = useState("");
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const isEditMode =
      profileData?.user?.status === "pending" ||
      (profileData?.user?.status === "active" &&
        (!profileData?.user?.name || !profileData?.user?.user_name));
    // ------------ ERRORS -------------
    const [errors, setErrors] = useState({
      fullName: "",
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
    });

    console.log("user Data: ", profileData);

    // ------------ VALIDATION -------------
    const validateStep1 = () => {
      const newErrors: any = {};

      if (!fullName.trim()) newErrors.fullName = "Full name is required";
      if (!email.trim()) newErrors.email = "Business email is required";
      if (!username.trim()) newErrors.username = "Username is required";

      if (!isEditMode) {
        if (!password) newErrors.password = "Password is required";
        if (!confirmPassword)
          newErrors.confirmPassword = "Confirm password is required";
        if (password !== confirmPassword)
          newErrors.confirmPassword =
            "Confirm password must match with password";
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    useEffect(() => {
      if (!isEditMode) return;

      if (confirmPassword && password !== confirmPassword) {
        setErrors((prev) => ({
          ...prev,
          confirmPassword: "Confirm password must match with password",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          confirmPassword: "",
        }));
      }
    }, [password, confirmPassword, isEditMode]);

    // PARENT को DATA भेजने वाला function
    const getFormData = () => {
      return {
        name: fullName,
        mobile,
        email,
        user_name: username,
        password,
        confirm_password: confirmPassword,
        isEditMode,
      };
    };

    // expose function to parent
    useImperativeHandle(ref, () => ({
      validateStep1,
      getFormData,
    }));

    useEffect(() => {
      if (profileData) {
        setFullName(profileData?.user?.name || "");
        setMobile(profileData?.user?.mobile || "");
        setEmail(profileData?.user?.email || "");
        setUsername(profileData?.user?.user_name || "");
      }
    }, [profileData]);

    useEffect(() => {
      const loadMobile = async () => {
        const savedMobile = await getMobileNumber();
        if (savedMobile) setMobile(savedMobile);
      };
      loadMobile();
    }, []);

    return (
      <View>
        <Text className="text-2xl font-bold text-gray-900 mt-2">
          Add Primary Business User
        </Text>

        <Text className="text-gray-500 mt-1 mb-6 text-sm">
          Create your main user account to manage business details,
          verification, and marketplace access.
        </Text>

        {/* FULL NAME */}
        <FormTextInput
          label="Full Name of Primary User"
          placeholder="Enter full name"
          value={fullName}
          onChangeText={setFullName}
          error={errors.fullName}
          required
        />

        {/* MOBILE */}
        <FormTextInput
          label="Mobile No"
          placeholder="Enter mobile number (Auto filled)"
          value={mobile}
          onChangeText={setMobile}
          disabled={emailVerified || mobile !== ""}
          readonly={mobile !== ""}
          keyboardType="phone-pad"
          maxLength={10}
        />

        {/* EMAIL + VERIFY BUTTON */}
        <View className="flex-row items-center mb-4">
          <View style={{ flex: 1 }}>
            <FormTextInput
              label="Business Mail ID of User"
              placeholder="Enter business email"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
              disabled={emailVerified}
              required
            />
          </View>

          <TouchableOpacity
            className={`px-4 py-3 rounded-lg ml-3 flex-row items-center ${
              emailVerified ? "bg-green-600" : "bg-blue-600"
            }`}
            onPress={emailVerified || emailLoading ? undefined : onVerifyEmail}
          >
            {emailLoading ? (
              <Text className="text-white font-medium mr-2">Sending...</Text>
            ) : (
              <Text className="text-white font-medium mr-2">
                {emailVerified && email ? "Verified ✓" : "Verify Email"}
              </Text>
            )}
            {!emailLoading && !emailVerified && (
              <ArrowRight size={16} color="#fff" />
            )}
          </TouchableOpacity>
        </View>

        {/* USERNAME */}
        <FormTextInput
          label="Enter Username"
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          error={errors.username}
          required
        />

        {/* PASSWORD */}
        <View></View>
        <FormTextInput
          label="Password"
          placeholder={!isEditMode ? "***********" : "Password"}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          disabled={!isEditMode}
          required
          infoTooltip={[
            "Minimum 8 characters",
            "At least one uppercase letter",
            "At least one number",
            "At least one special character",
          ]}
        />

        {/* CONFIRM PASSWORD */}
        <FormTextInput
          label="Confirm Password"
          placeholder={!isEditMode ? "***********" : "Confirm Password"}
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          error={errors.confirmPassword}
          disabled={!isEditMode}
          required
          infoTooltip={[
            "Minimum 8 characters",
            "At least one uppercase letter",
            "At least one number",
            "At least one special character",
          ]}
        />
      </View>
    );
  }
);

export default Step1;
