import FormImagePicker from "@/components/formsComponents/FormImagePicker";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import { InputRegex } from "@/utility/inputRegex";
import React from "react";
import { Text, View, useWindowDimensions } from "react-native";
import { useDispatch } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getStateFromGSTINStorage } from "@/utility/commonMethod";

export interface InvoicingIdentityData {
  businessName: string;
  gstin: string;
  placeOfSupply: string;
  business_contact: string;
  business_email: string;
  business_address: string;
  business_logo: string;
}

interface Props {
  onChange: (key: keyof InvoicingIdentityData, value: string | null) => void;
  values: InvoicingIdentityData;
  handleBlur: any;
  touched: any;
  errors: any;
}

const InvoicingIdentityCard: React.FC<Props> = ({
  values,
  onChange,
  handleBlur,
  touched,
  errors,
}) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const [state, setState] = React.useState<string>("");

  React.useEffect(() => {
  if (!values.gstin) return; // wait until GSTIN is available

  const autoSelectState = async () => {
    const stateValue = await getStateFromGSTINStorage(
      values.gstin,
      "stateName"
    );

    if (stateValue) {
      setState(stateValue);
      onChange("placeOfSupply", stateValue);
    }
  };

  autoSelectState();
}, [values.gstin]);

React.useEffect(() => {
  if (values.placeOfSupply && !state) {
    setState(values.placeOfSupply);
  }
}, []);

  return (
    <View className="">
      <Text className="text-xl font-semibold text-blue-900 mb-4">
        Invoicing Identity
      </Text>

      {/* ===== ROW 1 ===== */}
      <View className={`gap-3 mb-3 ${isMobile ? "flex-col" : "flex-row"}`}>
        <View className="flex-1">
          <FormTextInput
            inputType="alpha"
            disabled={true}
            label="Business Name"
            placeholder="Enter Business Name"
            value={values.businessName}
            onChangeText={(v) => onChange("businessName", v)}
          />
        </View>

        <View className="flex-1">
          <FormTextInput
            disabled={true}
            placeholder="Enter GSTIN"
            label="GSTIN"
            value={values.gstin}
            onChangeText={(v) => onChange("gstin", v)}
          />
        </View>

        <View className="flex-1">
          <FormTextInput
            disabled={true}
            placeholder="Enter Place of Supply"
            label="Place of Supply"
            value={state}
            // onChangeText={(v) => onChange("placeOfSupply", v)}
          />
        </View>
      </View>

      {/* ===== ROW 2 ===== */}
      <View className={`gap-3 mb-3 ${isMobile ? "flex-col" : "flex-row"}`}>
        <View className="flex-1 gap-2">
          <FormTextInput
            inputType="numeric"
            keyboardType="phone-pad"
            maxLength={10}
            placeholder="Enter Business Contact"
            label="Business Contact"
            value={values.business_contact}
            onChangeText={(v) => onChange("business_contact", v)}
            onBlur={() => handleBlur("business_contact")}
            error={
              touched.business_contact && errors.business_contact
                ? errors.business_contact
                : ""
            }
          />

          <FormTextInput
            customRegex={InputRegex.EMAIL}
            inputType="custom"
            placeholder="Enter Business Email"
            label="Business Email"
            keyboardType="email-address"
            maxLength={40}
            value={values.business_email}
            onChangeText={(v) => onChange("business_email", v)}
            error={
              touched.business_email && errors.business_email
                ? errors.business_email
                : ""
            }
          />
        </View>

        <View className="flex-1">
          <FormTextInput
            keyboardType="text"
            maxLength={200}
            placeholder="Enter Business Address"
            label="Business Address"
            multiline
            numberOfLines={6}
            value={values.business_address}
            onChangeText={(v) => onChange("business_address", v)}
            error={
              touched.business_address && errors.business_address
                ? errors.business_address
                : ""
            }
          />
        </View>

        <View className="flex-1">
          <FormImagePicker
            label="Business Logo"
            containerHeight={isMobile ? 149 : 135}
            value={values.business_logo as any}
            onChange={async (file) => {
              onChange("business_logo", file as any);
            }}
            error={
              touched.business_logo && errors.business_logo
                ? errors.business_logo
                : ""
            }
          />
        </View>
      </View>
    </View>
  );
};

export default InvoicingIdentityCard;
