import { City, State } from "country-state-city";
import { Formik } from "formik";
import React, { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { ScrollView, Text, View, useWindowDimensions } from "react-native";
import * as Yup from "yup";
import FormTextInput from "../formsComponents/FormTextInput";
import SingleSearchSelectInput from "../formsComponents/SingleSearchSelectInput";
import SingleSearchInput from "../formsComponents/SingleSearchInput";

interface Step2Props {
  gstData: any;
  bankMobile: any;
  onChangeBankMobile: (v: string) => void;
}

const UpdateGstStep2: React.ForwardRefRenderFunction<any, Step2Props> = (
  { gstData, bankMobile, onChangeBankMobile },
  ref,
) => {
  const { width } = useWindowDimensions();
  const formikErrorsRef = useRef<any>({});
  const isMobile = width < 768;

  const initialValues = {
    gstin: gstData?.gst?.gstin || "",
    pan: gstData?.gst?.pan || "",
    legalName: gstData?.gst?.legal_name || "",
    constitution: gstData?.gst?.constitution_type || "",
    businessEmail: "",
    businessMobile: bankMobile || "",
    add1: gstData?.gst?.registered_address?.address_line_1 || "",
    add2: gstData?.gst?.registered_address?.address_line_2 || "",
    add3: gstData?.gst?.registered_address?.address_line_3 || "",
    state:
      gstData?.gst?.registered_address?.state_iso ||
      gstData?.gst?.registered_address?.state ||
      "",
    city: gstData?.gst?.registered_address?.city || "",
    pincode: gstData?.gst?.registered_address?.pin_code || "",
  };

  const allStates = useMemo(() => {
    return State.getStatesOfCountry("IN").map((st) => ({
      label: st.name,
      value: st.isoCode,
      name: st.name,
      isoCode: st.isoCode,
    }));
  }, []);

  const getCities = (stateIso: string) => {
    if (!stateIso) return [];
    return City.getCitiesOfState("IN", stateIso).map((c) => ({
      label: c.name,
      value: c.name,
    }));
  };

  const formikValuesRef = useRef<any>({});

  const validateStep2 = async (values: any) => {
    try {
      await validationSchema.validate(values, { abortEarly: false });
      return { isValid: true };
    } catch (err: any) {
      return {
        isValid: false,
        message:
          err.inner?.[0]?.message || "Please correct the highlighted fields.",
      };
    }
  };

  const validationSchema = Yup.object().shape({
    businessEmail: Yup.string()
      .email("Invalid email address")
      .required("Business email is required"),
    businessMobile: Yup.string().required("Business mobile is required"),
    add1: Yup.string().required("Address is required"),
    state: Yup.string().required("State is required"),
    city: Yup.string().required("City is required"),
    pincode: Yup.string()
      .length(6, "Pincode must be exactly 6 digits")
      .required("Pincode is required"),
  });

  const formatFormData = (values: any) => {
    const stateObj = allStates.find((s) => s.value === values.state);

    return {
      ...values,
      stateName: stateObj?.name || "",
      stateCode: values.state,
    };
  };

  useImperativeHandle(ref, () => ({
    validateStep2: async () => {
      return await validateStep2(formikValuesRef.current);
    },
    getFormData: () => formatFormData(formikValuesRef.current),
  }));

  return (
    <Formik
      initialValues={initialValues}
      enableReinitialize
      validationSchema={validationSchema}
      validateOnChange={true}
      validateOnBlur={true}
      onSubmit={() => { }}
    >
      {({ values, handleChange, setFieldValue, errors, touched }) => {
        formikValuesRef.current = values;
        formikErrorsRef.current = errors;

        const selectedState = allStates.find(
          (st) => st.isoCode === values.state
        );

        const cityOptions = getCities(selectedState?.isoCode || "");

        return (
          <ScrollView
            style={{ flex: 1, backgroundColor: "#fff" }}
            contentContainerStyle={{ padding: 20 }}
          >
            <Text className="text-2xl font-bold text-gray-800">
              Verify Business Profile details
            </Text>

            <Text className="text-gray-500 mt-1 mb-6 text-sm leading-5">
              Check the GST-fetched details and update only if needed.
            </Text>

            <Text className="text-lg font-semibold text-gray-800 mb-3">
              Business Profile information
            </Text>

            <View
              className="gap-4"
              style={{ flexDirection: isMobile ? "column" : "row" }}
            >
              <View className="flex-1">
                <FormTextInput
                  label="GST Registration No"
                  value={values.gstin}
                  onChangeText={handleChange("gstin")}
                  placeholder="Enter your GST Number"
                  disabled
                />
              </View>

              <View className="flex-1">
                <FormTextInput
                  label="Business PAN No"
                  value={values.pan}
                  onChangeText={handleChange("pan")}
                  placeholder="Enter your Business PAN Number"
                  disabled
                />
              </View>
            </View>

            <View
              className="gap-4 mt-3"
              style={{ flexDirection: isMobile ? "column" : "row" }}
            >
              <View className="flex-1">
                <FormTextInput
                  label="Legal Name of Business"
                  value={values.legalName}
                  onChangeText={handleChange("legalName")}
                  placeholder="Enter your Legal Name of Business"
                  disabled
                />
              </View>

              <View className="flex-1">
                <FormTextInput
                  label="Constitution of Business"
                  value={values.constitution}
                  onChangeText={handleChange("constitution")}
                  placeholder="Enter your Constitution of Business"
                  disabled
                />
              </View>
            </View>

            <Text className="text-lg font-semibold text-gray-800 mt-8 mb-3">
              Business Contact information
            </Text>

            <View
              className="gap-4"
              style={{ flexDirection: isMobile ? "column" : "row" }}
            >
              <View className="flex-1">
                <FormTextInput
                  label="Business Email"
                  value={values.businessEmail}
                  onChangeText={handleChange("businessEmail")}
                  placeholder="Enter your Business Email"
                  error={touched.businessEmail ? errors.businessEmail : ""}
                />
              </View>

              <View className="flex-1">
                <FormTextInput
                  label="Business Mobile No"
                  value={values.businessMobile}
                  onChangeText={(text) => {
                    onChangeBankMobile(text);
                    setFieldValue("businessMobile", text);
                  }}
                  placeholder="Enter your Business Mobile Number"
                  disabled
                  error={touched.businessMobile ? errors.businessMobile : ""}
                />
              </View>
            </View>

            <View
              className="gap-4 mt-3"
              style={{ flexDirection: isMobile ? "column" : "row" }}
            >
              <View className="flex-1">
                <FormTextInput
                  label="Building / Flat / Door No"
                  value={values.add1}
                  onChangeText={handleChange("add1")}
                  placeholder="Enter your Building / Flat / Door No"
                  error={touched.add1 ? errors.add1 : ""}
                />
              </View>
              <View className="flex-1">
                <FormTextInput
                  label="Street / Road / Locality"
                  value={values.add2}
                  onChangeText={handleChange("add2")}
                  placeholder="Enter your Street / Road / Locality"
                />
              </View>
            </View>

            <View
              className="gap-4 mt-3"
              style={{ flexDirection: isMobile ? "column" : "row" }}
            >
              <View className="flex-1">
                <FormTextInput
                  label="Area / Sector / Colony"
                  value={values.add3}
                  onChangeText={handleChange("add3")}
                  placeholder="Enter your Area / Sector / Colony"
                />
              </View>

              <View className="flex-1">
                <SingleSearchInput
                  label="State"
                  value={values.state}
                  options={allStates}
                  placeholder="Select your State"
                  onChange={(v) => {
                    setFieldValue("state", v);
                    setFieldValue("city", "");
                  }}
                  error={touched.state ? errors.state : ""}
                />
              </View>
            </View>

            <View
              className="gap-4 mt-3"
              style={{ flexDirection: isMobile ? "column" : "row" }}
            >
              <View className="flex-1">
                <SingleSearchInput
                  label="District / City"
                  value={values.city}
                  options={cityOptions}
                  placeholder="Select your District / City"
                  onChange={(v) => setFieldValue("city", v)}
                  error={touched.city ? errors.city : ""}
                />
              </View>

              <View className="flex-1">
                <FormTextInput
                  label="Pin Code"
                  value={values.pincode}
                  maxLength={6}
                  inputType="numeric"
                  keyboardType="number-pad"
                  placeholder="Enter your Pin Code"
                  onChangeText={handleChange("pincode")}
                  error={touched.pincode ? errors.pincode : ""}
                />
              </View>
            </View>
          </ScrollView>
        );
      }}
    </Formik>
  );
};

export default forwardRef(UpdateGstStep2);
