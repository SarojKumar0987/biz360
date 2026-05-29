import IconTextButton from "@/components/custom/IconTextButton";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import { Formik, FormikProps } from "formik";
import React, { useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import PreferredTaxationCode from "../../components/invoiceSetting/preferredTaxationCode";
import ModalHeader from "../../sales-invoices/components/modal/ModalHeader";
import { applyTaxBasedOnState } from "../services/applyTaxBasedOnState";
import { parseGstRates } from "../services/useInventorySearch";
import DiscountInput from "./createInvoiceComponents/DiscountInput";
import { InvoiceItemAutoCalculator } from "./createInvoiceComponents/InvoiceItemAutoCalculator";
import {
  buildInvoiceItemValidationSchema,
  invoiceItemFields,
} from "./createInvoiceComponents/itemsInputeField";

interface Props {
  type: any;
  onSubmit: (values: any, resetForm: () => void) => void;
  onClose: () => void;
  initialValues?: any;
  apiErrorMessage?: string;
  setApiErrorMessage?: (msg: string) => void;
  draftData: any;
}

export default function AddInvoiceItemForm({
  type,
  onSubmit,
  onClose,
  initialValues,
  apiErrorMessage = "",
  setApiErrorMessage = () => {},
  draftData,
}: Props) {
  const defaultValues = invoiceItemFields.reduce(
    (acc: any, field) => {
      if (field.type !== "button") acc[field.name] = "";
      return acc;
    },
    {
      discount_type: "Percentage",
    },
  );
  const normalizedInitialValues = initialValues
    ? {
        ...initialValues,
        hsn_code: initialValues.hsn_code
          ? Array.isArray(initialValues.hsn_code)
            ? initialValues.hsn_code
            : [initialValues.hsn_code]
          : [],
      }
    : defaultValues;

  const [gstArrayData, setGstArrayData] = useState<any[]>([]);
  const formikRef = useRef<FormikProps<any>>(null);

  const sellerStateCode = draftData?.seller_info?.gstin?.substring(0, 2);

  const buyerStateCode = draftData?.buyer_info?.gstin?.substring(0, 2);

  const isIntraState = sellerStateCode === buyerStateCode;

  return (
    <>
      <ModalHeader title="Add Invoice Item" onClose={() => onClose()} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        {/* FORM SCROLL AREA */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          // contentContainerStyle={{ paddingBottom: 0 }} //  footer height
          className="flex-1"
        >
          <Formik
            innerRef={formikRef}
            initialValues={normalizedInitialValues}
            enableReinitialize
            validationSchema={buildInvoiceItemValidationSchema()}
            onSubmit={(values, { resetForm }) => {
              onSubmit(values, resetForm);
            }}
          >
            {({ values, handleChange, touched, errors, setFieldValue }) => (
              <View className="bg-white p-5 rounded-xl">
                <Text className="text-sm md:text-base text-gray-600 mb-5">
                  Please add requisite item details, veerify and click on
                  Proceed to next step
                </Text>

                <InvoiceItemAutoCalculator
                  values={values}
                  setFieldValue={setFieldValue}
                />

                <View className="flex-row flex-wrap justify-between gap-y-4">
                  {invoiceItemFields.map((field) => {
                    if (field.type === "hide" || field.type === "button")
                      return null;

                    if (field.name === "igst_rate" && isIntraState) {
                      return null;
                    }

                    if (
                      (field.name === "cgst_rate" ||
                        field.name === "sgst_rate") &&
                      !isIntraState
                    ) {
                      return null;
                    }

                    if (field.name === "discount_amount") {
                      React.useEffect(() => {
                        if (!values.discount_type) {
                          setFieldValue("discount_type", "Percentage", false);
                        }
                      }, []);
                      return (
                        <View className="w-full md:w-[48%]">
                          <DiscountInput
                            value={values.discount_amount}
                            baseAmount={
                              Number(values.unit_price || 0) *
                              Number(values.quantity || 0)
                            }
                            type={values.discount_type || "Percentage"}
                            onChangeValue={(v) =>
                              handleChange("discount_amount")(v)
                            }
                            onChangeType={(t) =>
                              setFieldValue("discount_type", t)
                            }
                            error={touched[field.name] && errors[field.name]}
                          />
                        </View>
                      );
                    }

                    if (field.name === "hsn_code") {
                      return (
                        <View
                          key={field.name}
                          className="w-[48%]"
                          style={{ zIndex: 999 }}
                        >
                          <PreferredTaxationCode
                            value={values[field.name]}
                            onChange={(list: any) => {
                              if (list.length > 0) {
                                setFieldValue(field.name, list);
                                const selectedHsnSac = list[0];
                                const gstRateOptions = parseGstRates(
                                  selectedHsnSac.supported_gst_rates,
                                );
                                if (initialValues) {
                                  let gstVal = "0";

                                  if (isIntraState) {
                                    // CGST + SGST case
                                    const cgst = parseFloat(
                                      initialValues.cgst_rate || "0",
                                    );
                                    const sgst = parseFloat(
                                      initialValues.sgst_rate || "0",
                                    );

                                    gstVal = String(cgst + sgst);
                                  } else {
                                    // IGST case
                                    gstVal = String(
                                      parseFloat(
                                        initialValues.igst_rate || "0",
                                      ),
                                    );
                                  }

                                  setFieldValue("select_gst_rate", gstVal);

                                  applyTaxBasedOnState(
                                    gstVal,
                                    setFieldValue,
                                    draftData,
                                  );
                                }

                                setGstArrayData(gstRateOptions);
                              }
                            }}
                            enhancedSelection={true}
                            touched={touched}
                            errors={errors}
                          />
                        </View>
                      );
                    }

                    if (field.name === "select_gst_rate") {
                      return (
                        <View className="w-full md:w-[48%]">
                          <FormSelect
                            disabled={!gstArrayData.length}
                            label={field.label}
                            options={gstArrayData}
                            selectedValue={values[field.name]}
                            onValueChange={(val: any) => {
                              const gstVal = val.toString();

                              setFieldValue(field.name, gstVal);

                              applyTaxBasedOnState(
                                gstVal,
                                setFieldValue,
                                draftData,
                              );
                            }}
                            error={touched[field.name] && errors[field.name]}
                          />
                        </View>
                      );
                    }

                    if (field.name === "unit_of_measure") {
                      return (
                        <View className="w-full md:w-[48%]">
                          <FormSelect
                            label={field.label}
                            options={field.options || []}
                            selectedValue={values[field.name]}
                            onValueChange={(val: any) => {
                              setFieldValue(field.name, val);
                            }}
                            error={touched[field.name] && errors[field.name]}
                          />
                        </View>
                      );
                    }

                    return (
                      <View key={field.name} className="w-[48%]">
                        <FormTextInput
                          disabled={field.disabled}
                          keyboardType={field.keyboardType}
                          maxLength={field.maxLength}
                          inputType={field.inputType}
                          label={field.label}
                          value={values[field.name]}
                          onChangeText={handleChange(field.name)}
                          error={touched[field.name] && errors[field.name]}
                        />
                      </View>
                    );
                  })}
                </View>

                {apiErrorMessage ? (
                  <View>
                    <StatusBadge
                      message={apiErrorMessage}
                      type="error"
                      onClose={() => setApiErrorMessage?.("")}
                    />
                  </View>
                ) : null}
              </View>
            )}
          </Formik>
        </ScrollView>

        {/*  STICKY FOOTER */}
        <View className="flex-row justify-end gap-3 px-4 py-3 bg-white border-t border-gray-200">
          <IconTextButton title="Cancel" onPress={onClose} className="px-6" />
          <IconTextButton
            title="Save Item"
            bgColor="bg-purple-600"
            className="px-6"
            onPress={() => formikRef.current?.handleSubmit()}
          />
        </View>
      </KeyboardAvoidingView>
    </>
  );
}
