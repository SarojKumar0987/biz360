import { CheckCircle, Circle, Landmark, Radio } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import FormTextInput from "../formsComponents/FormTextInput";

interface BankVerifiedSuccessProps {
  selectedAccount: any;
  onSelectAccount: (acc: any) => void;
  onAccountMatch: (isMatch: boolean) => void;
  onAccountNumberChange: (value: string) => void;
  bankData?: any;
  bankDataLoading?: boolean | any;
}

const BankVerifiedSuccess: React.FC<BankVerifiedSuccessProps> = ({
  selectedAccount,
  onSelectAccount,
  onAccountMatch,
  onAccountNumberChange,
  bankData,
  bankDataLoading,
}) => {
  const [enteredAccNo, setEnteredAccNo] = useState("");
  const [isMatched, setIsMatched] = useState(false);

  useEffect(() => {
    if (!selectedAccount) {
      onAccountMatch(false);
      return;
    }

    const entered = enteredAccNo.replace(/\s/g, ""); // remove spaces
    const last4Masked = selectedAccount.account_number.slice(-4);

    const isMatched =
      entered.length >= 4 &&
      entered.slice(-4) === last4Masked;
    setIsMatched(isMatched);
    onAccountMatch(isMatched);
    onAccountNumberChange(enteredAccNo);
  }, [enteredAccNo, selectedAccount]);

  return (
    <View className="w-full">
      <Text className="text-2xl font-bold text-gray-900 mt-2">
        Verify Banking Details
      </Text>

      <Text className="text-gray-500 mt-1 mb-5 text-sm leading-5">
        Please select the banking details for your business and enter full
        account no to verify. This account will be marked as primary business
        account.
      </Text>

      {!bankDataLoading && Array.isArray(bankData?.data?.banks) &&
        bankData?.data?.banks?.map((item: any) => (
          <TouchableOpacity
            key={item.account_number}
            className="border border-gray-300 rounded-xl p-4 mb-4 flex-row justify-between items-center"
            onPress={() => onSelectAccount(item)}
          >
            <View className="flex-row items-center space-x-3">
              <View className="w-10 h-10 rounded-full bg-[#6B4EFF] flex items-center justify-center">
                <Landmark size={20} color="#fff" />
              </View>

              <View>
                <Text className="font-semibold text-gray-700">
                  {item.bank_name} | {item.account_number}
                </Text>

                <Text className="text-gray-500 text-sm mt-1">
                  {item.account_type} | IFSC {item.ifsc_code}
                </Text>
              </View>
            </View>

            {selectedAccount?.account_number === item.account_number ? (
              <CheckCircle size={22} color="#6B4EFF" />
            ) : (
              <Circle size={22} color="#bdbdbd" />
            )}
          </TouchableOpacity>
        ))}
      <View className="relative">
        <FormTextInput
          placeholder="Enter Full Account No"
          label="Full Account No of Selected Bank"
          inputType="numeric"
          value={enteredAccNo}
          onChangeText={setEnteredAccNo}
          keyboardType="number-pad"
          infoTooltip={[
            "Please enter the full account number to verify.", 
            "The last 4 digits should match with the selected account."
          ]}
        />
      </View>
    </View>
  );
};

export default BankVerifiedSuccess;
