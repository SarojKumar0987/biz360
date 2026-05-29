import {
  Building2,
  CheckCircle,
  Circle,
  Landmark,
  Wallet,
} from "lucide-react-native";
import React, { forwardRef, useImperativeHandle } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import FormTextInput from "../formsComponents/FormTextInput";
import BankVerifiedSuccess from "./BankVerifiedSuccess";
import UploadVerificationDocument from "./UploadVerificationDocument";
import SingleSearchSelectInput from "../formsComponents/SingleSearchSelectInput";
import SearchableFormSelect from "../formsComponents/SearchableFormSelect";
import SingleSearchInput from "../formsComponents/SingleSearchInput";

interface Step3Props {
  mobile: string | any;
  onChangeMobile: (value: string) => void;
  selectedAA: string | null;
  onSelectAA: (value: string) => void;
  consent: boolean;
  onToggleConsent: () => void;
  bankStatus: "pending" | "success" | "failed" | string;
  uploadDocRef: any;
  institutionData?: any;
  bankData?: any;
  bankDataLoading?: boolean | any;
}

const Step3: React.ForwardRefRenderFunction<any, Step3Props> = (
  {
    mobile,
    onChangeMobile,
    selectedAA,
    onSelectAA,
    consent,
    onToggleConsent,
    bankStatus,
    uploadDocRef,
    institutionData,
    bankData,
    bankDataLoading,
  },
  ref,
) => {
  const AA_OPTIONS = [
    { name: "Finvu", icon: Landmark },
    { name: "Anumati", icon: Building2 },
    { name: "One Money", icon: Wallet },
  ];

  const [selectedAccount, setSelectedAccount] = React.useState<number | null>(
    null,
  );
  const [isMatched, setIsMatched] = React.useState<boolean>(false);
  const [fullAccNo, setFullAccNo] = React.useState<string>("");
  const [mobileError, setMobileError] = React.useState("");
  const [selectedBank, setSelectedBank] = React.useState<string>("");
  const [bankError, setBankError] = React.useState("");

  const validateStep3 = () => {
    let isValid = true;

    if (!mobile || mobile.length !== 10) {
      setMobileError("Please enter valid 10-digit mobile number.");
      isValid = false;
    }

    if (!selectedBank) {
      setBankError("Please select your business linked bank.");
      isValid = false;
    }

    if (!selectedAA) {
      isValid = false;
    }

    if (!consent) {
      isValid = false;
    }

    return isValid;
  };

  const bankOptions = React.useMemo(() => {
    if (!institutionData || !Array.isArray(institutionData)) return [];

    return institutionData
      .filter((item: any) => item.inst_type === "Bank")
      .map((item: any) => ({
        label: item.name,
        value: String(item.id),
      }));
  }, [institutionData]);

  const getFormData = () => {
    return {
      mobile,
      aa_provider: selectedAA,
      consent,
      fullAccNo,
      isMatched,
      bank_id: selectedBank ? Number(selectedBank) : null,
    };
  };

  useImperativeHandle(ref, () => ({
    validateStep3,
    getFormData,
  }));

  const validateMobile = (value: string) => {
    const regex = /^[6-9]\d{9}$/;
    if (!regex.test(value)) {
      setMobileError("Please enter a valid 10-digit mobile number.");
      return false;
    }
    setMobileError("");
    return true;
  };

  React.useEffect(() => {
    if (mobile) validateMobile(mobile);
  }, [mobile]);

  if (bankStatus === "success")
    return (
      <BankVerifiedSuccess
        onAccountNumberChange={setFullAccNo}
        selectedAccount={selectedAccount}
        onSelectAccount={(acc) => setSelectedAccount(acc)}
        onAccountMatch={(match) => setIsMatched(match)}
        bankData={bankData}
        bankDataLoading={bankDataLoading}
      />
    );
  if (bankStatus === "failed")
    return <UploadVerificationDocument ref={uploadDocRef} />;

  return (
    <View className="w-full">
      {/* TITLE */}
      <Text className="text-2xl font-bold text-gray-800 mt-4">
        Verify Banking Details
      </Text>

      <Text className="text-gray-500 mt-2 leading-6">
        Verify your bank account to earn a Verified Business Badge and unlock
        Pre-Approved Loan Offers. Account verification is required to activate
        all marketplace services. Please enter your business bank linked mobile
        number to proceed.
      </Text>

      {/* INPUT FIELD */}
      <View className="mt-6">
        <FormTextInput
          label="Business Linked Mobile Number"
          placeholder="Enter Business Banking Linked Mobile No."
          value={mobile}
          onChangeText={onChangeMobile}
          keyboardType="number-pad"
          maxLength={10}
          inputType="numeric"
          error={mobileError}
        // disabled={mobile}
        />
      </View>
      <View className="mt-6">
        <SingleSearchInput
          label="Business Linked Bank"
          placeholder="Select Business Linked Bank"
          required
          value={selectedBank}
          options={bankOptions}
          onChange={(val: any) => {
            setSelectedBank(val);
            setBankError("");
          }}
          error={bankError}
        />
      </View>

      {/* OPTIONS */}
      <Text className="text-gray-600 mt-6 mb-2">
        Please select one of the RBI approved Account Aggregator
      </Text>

      {AA_OPTIONS.map(({ name, icon: Icon }) => (
        <TouchableOpacity
          key={name}
          onPress={() => onSelectAA(name)}
          className="flex-row items-center justify-between border border-gray-300 rounded-xl px-4 py-4 mb-3"
        >
          <View className="flex-row items-center">
            <Icon size={22} color="#6B4EFF" />
            <Text className="text-gray-700 text-base ml-3">{name}</Text>
          </View>

          {selectedAA === name ? (
            <CheckCircle size={22} color="#6B4EFF" />
          ) : (
            <Circle size={22} color="#bdbdbd" />
          )}
        </TouchableOpacity>
      ))}

      {/* CONSENT */}
      <TouchableOpacity
        onPress={onToggleConsent}
        className="flex-row mt-4 items-start"
        activeOpacity={0.7}
      >
        {consent ? (
          <CheckCircle size={20} color="#6B4EFF" />
        ) : (
          <Circle size={20} color="#6B4EFF" />
        )}

        <Text className="text-gray-600 ml-2 flex-1 text-sm leading-5">
          I allow Antworks P2P Financing Pvt. Ltd. to access my financial data
          through the RBI approved Account Aggregator for verification and
          credit evaluation.
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default forwardRef(Step3);
