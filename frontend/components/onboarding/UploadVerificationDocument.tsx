import { Formik } from "formik";
import React, { forwardRef, useImperativeHandle } from "react";
import { Text, TextInput, View } from "react-native";
import * as Yup from "yup";
import UploadDocumentInput from "../formsComponents/UploadDocumentInput";

const VerificationSchema = Yup.object().shape({
  gstFile: Yup.mixed().required("GST document is required"),
  bankStatement: Yup.mixed().required("Bank statement is required"),
  remarks: Yup.string().optional(),
});

const UploadVerificationDocument = forwardRef((props, ref) => {
  let formikRef: any = null;

  useImperativeHandle(ref, () => ({
    validateUploadDocs: () => {
      if (!formikRef) return false;
      return formikRef.validateForm().then((errors: any) => {
        if (Object.keys(errors).length) return false;
        return true;
      });
    },

    getUploadDocsData: () => {
      if (!formikRef) return null;
      return formikRef.values;
    },
  }));

  return (
    <Formik
      innerRef={(r) => (formikRef = r)}
      initialValues={{
        gstFile: null,
        bankStatement: null,
        remarks: "",
      }}
      validationSchema={VerificationSchema}
      onSubmit={(values) => {
        console.log("UPLOAD DOCUMENT FORM:", values);
      }}
    >
      {({
        values,
        errors,
        touched,
        setFieldValue,
        handleChange,
        handleSubmit,
      }) => (
        <View className="w-full h-full p-4">
          {/* HEADER */}
          <Text className="text-2xl font-bold text-gray-900 mt-2">
            Upload Verification Document
          </Text>

          <Text className="text-gray-500 mt-1 mb-5 text-sm leading-5">
            Please upload verification documents to get verified. Our support
            team will review them.
          </Text>

          {/* GST Upload */}
          <UploadDocumentInput
            label="Upload GST Registration Document"
            required={true}
            value={values.gstFile}
            onChange={(file) => setFieldValue("gstFile", file)}
            allowedTypes={["application/pdf", "image/png", "image/jpeg"]}
            maxSizeMB={5}
            error={touched.gstFile && errors.gstFile ? errors.gstFile : ""}
          />

          {/* Bank Statement Upload */}
          <UploadDocumentInput
            label="Upload Bank Statement"
            required={true}
            value={values.bankStatement}
            onChange={(file) => setFieldValue("bankStatement", file)}
            allowedTypes={["application/pdf", "image/png", "image/jpeg"]}
            maxSizeMB={5}
            error={
              touched.bankStatement && errors.bankStatement
                ? errors.bankStatement
                : ""
            }
          />

          {/* Remarks */}
          <TextInput
            placeholder="Remarks (If Any)"
            value={values.remarks}
            onChangeText={handleChange("remarks")}
            className="border border-gray-300 rounded-lg px-4 py-3 text-base mt-4"
            multiline
          />
        </View>
      )}
    </Formik>
  );
});

export default UploadVerificationDocument;
