import { Formik } from "formik";
import React, { forwardRef, useImperativeHandle, useRef } from "react";
import { Text, View } from "react-native";
import * as Yup from "yup";
import FormSelect from "../formsComponents/FormSelect";
import UploadDocumentInput from "../formsComponents/UploadDocumentInput";

interface Step4Props {
  onLearnMore?: () => void;
  onSubmitStep?: (values: any) => void;
}

// -------------------- VALIDATION SCHEMA -----------------------
const Step4Schema = Yup.object().shape({
  logo: Yup.mixed().required("Business Logo is required"),
  industry_type: Yup.string().required("Industry type is required"),
});

const Step4 = forwardRef<any, Step4Props>(
  ({ onLearnMore, onSubmitStep }, ref) => {
    const formikRef = useRef<any>(null);

    // -------------------- EXPOSE METHODS -----------------------
    useImperativeHandle(ref, () => ({
      validateStep4: async () => {
        if (!formikRef.current) return false;

        const errors = await formikRef.current.validateForm();
        formikRef.current.setTouched({
          logo: true,
          industry_type: true,
        });

        return Object.keys(errors).length === 0;
      },

      getFormData: () => {
        if (!formikRef.current) return null;
        return formikRef.current.values;
      },

      submitStep4: () => {
        if (!formikRef.current) return;
        formikRef.current.handleSubmit();
      },
    }));

    return (
      <Formik
        innerRef={formikRef}
        initialValues={{
          logo: null,
          industry_type: "",
        }}
        validationSchema={Step4Schema}
        onSubmit={(values) => {
          onSubmitStep?.(values);
        }}
      >
        {({ values, errors, touched, setFieldValue }) => (
          <View className="w-full">
            {/* --------------------------- HEADER --------------------------- */}
            <Text className="text-2xl font-bold text-green-600 mt-2">
              Your Business Get Verified
            </Text>

            <Text className="text-gray-500 mt-1 mb-5 text-sm leading-5">
              Now proceed to update your business preferences to activate
              customized features available to boost your business.
            </Text>

            {/* ------------------------ Industry Type ------------------------ */}
            <FormSelect
              label="Select Industry Type"
              selectedValue={values.industry_type}
              options={[
                "FMCG & Food Processing",
                "Agriculture & Agro-tech",
              ].map((ind) => ({
                label: ind,
                value: ind,
              }))}
              placeholder="Select Industry Type"
              onValueChange={(v) => setFieldValue("industry_type", v)}
              error={
                touched.industry_type
                  ? (errors.industry_type as string)
                  : undefined
              }
            />

            {/* ------------------------ Logo Upload ------------------------ */}
            <UploadDocumentInput
              label="Upload Business Logo"
              required={true}
              value={values.logo}
              onChange={(file) => setFieldValue("logo", file)}
              maxSizeMB={5}
              allowedTypes={["image/png", "image/jpeg", "application/pdf"]}
              error={touched.logo ? (errors.logo as string) : undefined}
            />
          </View>
        )}
      </Formik>
    );
  }
);

export default Step4;
