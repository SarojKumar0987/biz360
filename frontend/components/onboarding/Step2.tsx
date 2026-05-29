import { getMobileNumber } from "@/utility/siteConfig";
import { validateGSTIN } from "@/utility/validateGSTIN";
import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import FormTextInput from "../formsComponents/FormTextInput";

interface Step2Props {
  gstInput: string;
  onChangeGst: (text: string) => void;
  loading: boolean;
  bankMobile: any;
  onChangeBankMobile: (text: string) => void;
  gstData: any | null;
  onFetchGst: () => void;
  onLearnMore?: () => void;
}

const Step2 = ({
  gstInput,
  onChangeGst,
  loading,
  onFetchGst,
  bankMobile,
  onChangeBankMobile,
}: Step2Props) => {
  const [gstError, setGstError] = React.useState("");
  const [isValidGst, setIsValidGst] = React.useState(false);
  const [isBankLinked, setIsBankLinked] = React.useState(true);
  const [mobileError, setMobileError] = React.useState("");

  const handleMobileChange = (text: string) => {
    onChangeBankMobile(text);

    if (!text) {
      setMobileError("");
      return;
    }

    // Must start with 6,7,8,9 AND must be 10 digits
    const isValid = /^[6-9]\d{0,9}$/.test(text);

    if (!isValid) {
      setMobileError("Please enter valid mobile number.");
    } else if (text.length !== 10) {
      setMobileError("Mobile number must be 10 digits");
    } else {
      setMobileError("");
    }
  };

  // Validate when user types
  React.useEffect(() => {
    if (!gstInput) {
      setGstError("");
      setIsValidGst(false);
      return;
    }

    const { valid, error } = validateGSTIN(gstInput);

    setGstError(error);
    setIsValidGst(valid);
  }, [gstInput]);

  return (
    <View className="w-full">
      {/* --------------------------- HEADER --------------------------- */}
      <Text className="text-2xl font-bold text-gray-900 mt-2">
        Create Business Profile With GSTIN
      </Text>

      <Text className="text-gray-500 mt-1 mb-5 text-sm leading-5">
        Creating your business profile on Biz360 using your GST number and
        Business Banking Linked Mobiile no will helps us instantly verify your
        business and auto-fill accurate details.
      </Text>

      {/* --------------------------- GST CARD --------------------------- */}
      <TouchableOpacity
        activeOpacity={0.95}
        className="border border-purple-300 bg-purple-50 rounded-xl p-4 mb-5 flex-row items-start"
        onPress={onFetchGst}
      >
        {/* ICON */}
        <View
          className={`w-12 h-12 rounded-full justify-center items-center bg-purple-600 mr-4`}
        >
          <Text className="text-white font-bold">G</Text>
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-gray-800">
            Smart business onboarding using GSTIN
          </Text>
          <Text className="text-xs text-gray-500">
            Fetch information from GST Portal for smooth onboarding
          </Text>
        </View>
      </TouchableOpacity>

      {/* ----------------------------- BANK LINKED MOBILE ----------------------------- */}

      <Text className="text-sm mt-2 mb-2 font-medium text-gray-700">
        Is this your business bank–linked mobile number?
      </Text>

      <View className="flex-row items-center mb-3">
        {/* YES */}
        <TouchableOpacity
          onPress={async () => {
            setIsBankLinked(true);

            const savedMobile = await getMobileNumber();
            if (savedMobile) {
              onChangeBankMobile(savedMobile); // auto-set stored mobile number
            }

            setMobileError(""); // clear validation errors
          }}
          className="flex-row items-center mr-6"
        >
          <View
            className={`w-5 h-5 rounded-full border mr-2 ${
              isBankLinked
                ? "bg-purple-600 border-purple-600"
                : "border-gray-400"
            }`}
          />
          <Text className="text-gray-700">Yes</Text>
        </TouchableOpacity>

        {/* NO */}
        <TouchableOpacity
          onPress={() => setIsBankLinked(false)}
          className="flex-row items-center"
        >
          <View
            className={`w-5 h-5 rounded-full border mr-2 ${
              !isBankLinked
                ? "bg-purple-600 border-purple-600"
                : "border-gray-400"
            }`}
          />
          <Text className="text-gray-700">No</Text>
        </TouchableOpacity>
      </View>

      {/* SHOW MOBILE INPUT ONLY IF YES */}

      <FormTextInput
        label="Bank Linked Mobile No"
        placeholder="Enter mobile number"
        value={bankMobile}
        onChangeText={handleMobileChange}
        keyboardType="numeric"
        inputType="numeric"
        maxLength={10}
        disabled={isBankLinked}
        error={mobileError}
      />

      {/* --------------------------- GST INPUT --------------------------- */}

      <FormTextInput
        label="GST Number"
        placeholder="03AAACV6184J2Z7"
        value={gstInput.toUpperCase()}
        onChangeText={(t) => onChangeGst(t.toUpperCase())}
        maxLength={15}
        keyboardType="default"
        disabled={loading}
        error={gstError}
      />

      {/* FETCH BUTTON */}
      <TouchableOpacity
        onPress={(e: any) => {
          e?.preventDefault?.();
          isValidGst && onFetchGst();
        }}
        activeOpacity={0.85}
        disabled={!isValidGst || loading}
        className={`rounded-lg py-3 px-4 flex-row items-center justify-center mb-5 ${
          !isValidGst || loading ? "bg-purple-300" : "bg-purple-600"
        }`}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white font-semibold">Fetch →</Text>
        )}
      </TouchableOpacity>

      {/* --------------------------- GST DATA --------------------------- */}
      {/* {gstData && (
        <View className="bg-green-50 border border-green-100 rounded-md p-4 mb-6">
          <Text className="text-green-700 mb-3 font-medium">
            Details Fetched Successfully (Eligible for Autofill Data)
          </Text>

          {Object.entries(gstData).map(([key, value]) => (
            <View key={key} className="flex-row mb-2 items-start">
              <Text className="font-semibold text-sm capitalize flex-1">
                {key.replace(/_/g, " ")}
              </Text>
              <Text className="text-sm flex-[2]">: {String(value)}</Text>
            </View>
          ))}
        </View>
      )} */}

      {/* --------------------------- LEARN MORE CARD --------------------------- */}
      <View className="rounded-xl border border-gray-200 p-4 mb-8 flex-row items-center">
        <View className="w-12 h-12 rounded-full bg-gray-100 justify-center items-center mr-4">
          <Text className="font-bold">i</Text>
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-gray-800">
            Learn More About Platform
          </Text>
          <Text className="text-xs text-gray-500">
            Stay on the web, no downloading.
          </Text>
        </View>
        <TouchableOpacity className="bg-pink-400 px-3 py-2 rounded-full">
          <Text className="text-white text-xs font-semibold">Learn More</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default React.memo(Step2);
