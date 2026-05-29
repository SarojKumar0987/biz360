import { Formik, FormikProps } from "formik";
import React, { useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";

import IconTextButton from "@/components/custom/IconTextButton";
import FormImagePicker from "@/components/formsComponents/FormImagePicker";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import ModalHeader from "../../sales-invoices/components/modal/ModalHeader";
import {
  buildCatalogValidationSchema,
  catalogInitialValues,
  getCatalogFields,
} from "../services/catalogFields";

export default function CatalogForm({
  onSubmit,
  onClose,
  apiErrorMessage,
  setApiErrorMessage,
  isLoading,
  catalogData,
  industriesList,
  categoriesList,
  subcategoriesList,
}: any) {
  const formikRef = useRef<FormikProps<any>>(null);

  const getInitialValues = (data: any) => {
    return {
      ...catalogInitialValues,
      industry_id: data?.industry_id || "",
      category_id: data?.category_id || "",
      subcategory_id: data?.subcategory_id || "",
      name: data?.name || "",
      description: data?.description || "",
      item_type: data?.item_type || "product",
      sku: data?.sku || "",
      barcode: data?.barcode || "",
      unit: data?.unit || "piece",
      unit_value: data?.unit_value !== undefined ? data?.unit_value : 1,
      allow_decimal_qty:
        data?.allow_decimal_qty !== undefined ? data?.allow_decimal_qty : false,
      min_price: data?.min_price !== undefined ? data?.min_price : 0,
      max_price: data?.max_price !== undefined ? data?.max_price : 0,
      price_type: data?.price_type || "fixed",
      display_price:
        data?.display_price !== undefined ? data?.display_price : 0,
      default_discount_percentage:
        data?.default_discount_percentage !== undefined
          ? data?.default_discount_percentage
          : 0,
      gst_percentage:
        data?.gst_percentage !== undefined ? data?.gst_percentage : 18,
      tax_type: data?.tax_type || "GST",
      is_taxable: data?.is_taxable !== undefined ? data?.is_taxable : true,
      hsn_code: data?.hsn_code || "",
      sac_code: data?.sac_code || "",
      cess_percentage:
        data?.cess_percentage !== undefined ? data?.cess_percentage : 0,
      price_includes_tax:
        data?.price_includes_tax !== undefined
          ? data?.price_includes_tax
          : true,
      currency: data?.currency || "INR",
      stock_quantity:
        data?.stock_quantity !== undefined ? data?.stock_quantity : 0,
      moq: data?.moq !== undefined ? data?.moq : 1,
      max_order_qty:
        data?.max_order_qty !== undefined ? data?.max_order_qty : 1,
      is_negotiable:
        data?.is_negotiable !== undefined ? data?.is_negotiable : false,
      is_active: data?.is_active !== undefined ? data?.is_active : true,
      primary_image: data?.primary_image || "",
      tags: data?.tags || "",
      sort_order: data?.sort_order?.toString() || "",
      status: data?.status || "active",
      approval_status: data?.approval_status || "approved",
    };
  };

  const formInitialValues = getInitialValues(catalogData);
  const allFields = getCatalogFields(
    industriesList,
    categoriesList,
    subcategoriesList,
  );

  // Group fields logically for display
  const groupFields = (fieldName: string) => {
    const basicInfo = ["name", "item_type", "sku", "barcode", "tags"];
    const categorization = ["industry_id", "category_id", "subcategory_id"];
    const pricingTax = [
      "price_type",
      "display_price",
      "min_price",
      "max_price",
      "default_discount_percentage",
      "gst_percentage",
      "tax_type",
      "is_taxable",
      "hsn_code",
      "sac_code",
      "cess_percentage",
      "price_includes_tax",
    ];
    const inventory = [
      "unit",
      "unit_value",
      "allow_decimal_qty",
      "currency",
      "stock_quantity",
      "moq",
      "max_order_qty",
      "is_negotiable",
    ];
    const mediaStatus = [
      "primary_image",
      "sort_order",
      "status",
      "approval_status",
      "is_active",
    ];

    if (basicInfo.includes(fieldName)) return "basicInfo";
    if (categorization.includes(fieldName)) return "categorization";
    if (pricingTax.includes(fieldName)) return "pricingTax";
    if (inventory.includes(fieldName)) return "inventory";
    if (mediaStatus.includes(fieldName)) return "mediaStatus";
    return "other";
  };

  const renderField = (
    field: any,
    values: any,
    handleChange: any,
    errors: any,
    touched: any,
    setFieldValue: any,
  ) => {
    if (field.type === "select") {
      return (
        <View key={field.name} className="w-[48%] mb-4">
          <FormSelect
            label={field.label}
            options={field.option ?? []}
            selectedValue={values[field.name]}
            onValueChange={(val: any) => setFieldValue(field.name, val)}
            error={touched[field.name] && errors[field.name]}
          />
        </View>
      );
    }
    if (field.type === "file") {
      return (
        <View key={field.name} className="w-[48%] mb-4">
          <FormImagePicker
            label={field.label}
            value={values[field.name]}
            onChange={(file) => setFieldValue(field.name, file)}
            error={
              touched[field.name] && errors[field.name]
                ? errors[field.name]
                : ""
            }
          />
        </View>
      );
    }

    return (
      <View
        key={field.name}
        className={field.type === "textarea" ? "w-full mb-4" : "w-[48%] mb-4"}
      >
        <FormTextInput
          label={field.label}
          value={String(values[field.name] ?? "")}
          onChangeText={handleChange(field.name)}
          error={
            touched[field.name] && errors[field.name]
              ? String(errors[field.name])
              : ""
          }
          keyboardType={field.keyboardType}
          maxLength={field.maxLength}
          inputType={field.inputType}
          multiline={field.type === "textarea"}
          numberOfLines={field.type === "textarea" ? 4 : 1}
        />
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <ModalHeader title="Product Catalog Management" onClose={onClose} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView className="flex-1 px-4">
          <Formik
            innerRef={formikRef}
            initialValues={formInitialValues}
            validationSchema={buildCatalogValidationSchema()}
            enableReinitialize
            onSubmit={(values, { resetForm }) => {
              onSubmit(values, resetForm);
            }}
          >
            {({ values, handleChange, errors, touched, setFieldValue }) => (
              <View className="pb-8">
                <Text className="text-gray-500 mb-6 font-medium">
                  Enter complete catalog product details below.
                </Text>

                {/* SECTION 1: CATEGORIZATION */}
                <View className="mb-6 p-4 bg-purple-50/50 rounded-2xl border border-purple-100">
                  <Text className="text-purple-900 font-bold text-base mb-4 border-b border-purple-200 pb-2">
                    1. Categorization & Hierarchy
                  </Text>
                  <View className="flex-row flex-wrap justify-between">
                    {allFields
                      .filter((f) => groupFields(f.name) === "categorization")
                      .map((f) =>
                        renderField(
                          f,
                          values,
                          handleChange,
                          errors,
                          touched,
                          setFieldValue,
                        ),
                      )}
                  </View>
                </View>

                {/* SECTION 2: BASIC INFO */}
                <View className="mb-6 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                  <Text className="text-blue-900 font-bold text-base mb-4 border-b border-blue-200 pb-2">
                    2. Product Basic Details
                  </Text>
                  <View className="flex-row flex-wrap justify-between">
                    {allFields
                      .filter((f) => groupFields(f.name) === "basicInfo")
                      .map((f) =>
                        renderField(
                          f,
                          values,
                          handleChange,
                          errors,
                          touched,
                          setFieldValue,
                        ),
                      )}
                  </View>
                </View>

                {/* SECTION 3: PRICING & TAXATION */}
                <View className="mb-6 p-4 bg-green-50/50 rounded-2xl border border-green-100">
                  <Text className="text-green-900 font-bold text-base mb-4 border-b border-green-200 pb-2">
                    3. Pricing & Taxes
                  </Text>
                  <View className="flex-row flex-wrap justify-between">
                    {allFields
                      .filter((f) => groupFields(f.name) === "pricingTax")
                      .map((f) =>
                        renderField(
                          f,
                          values,
                          handleChange,
                          errors,
                          touched,
                          setFieldValue,
                        ),
                      )}
                  </View>
                </View>

                {/* SECTION 4: INVENTORY & STOCK */}
                <View className="mb-6 p-4 bg-yellow-50/50 rounded-2xl border border-yellow-100">
                  <Text className="text-yellow-900 font-bold text-base mb-4 border-b border-yellow-200 pb-2">
                    4. Inventory & Ordering Limits
                  </Text>
                  <View className="flex-row flex-wrap justify-between">
                    {allFields
                      .filter((f) => groupFields(f.name) === "inventory")
                      .map((f) =>
                        renderField(
                          f,
                          values,
                          handleChange,
                          errors,
                          touched,
                          setFieldValue,
                        ),
                      )}
                  </View>
                </View>

                {/* SECTION 5: MEDIA & STATUS */}
                <View className="mb-6 p-4 bg-red-50/50 rounded-2xl border border-red-100">
                  <Text className="text-red-900 font-bold text-base mb-4 border-b border-red-200 pb-2">
                    5. Images & Global Status
                  </Text>
                  <View className="flex-row flex-wrap justify-between">
                    {allFields
                      .filter((f) => groupFields(f.name) === "mediaStatus")
                      .map((f) =>
                        renderField(
                          f,
                          values,
                          handleChange,
                          errors,
                          touched,
                          setFieldValue,
                        ),
                      )}

                    {/* Description field at the end */}
                    {allFields
                      .filter((f) => f.name === "description")
                      .map((f) =>
                        renderField(
                          f,
                          values,
                          handleChange,
                          errors,
                          touched,
                          setFieldValue,
                        ),
                      )}
                  </View>
                </View>

                {apiErrorMessage ? (
                  <StatusBadge
                    message={apiErrorMessage}
                    type="error"
                    onClose={() => setApiErrorMessage("")}
                  />
                ) : null}
              </View>
            )}
          </Formik>
        </ScrollView>

        {/* Footer */}
        <View className="flex-row justify-end gap-3  py-3 bg-white border-t">
          <IconTextButton title="Cancel" onPress={onClose} />

          <IconTextButton
            title="Submit Product"
            loading={isLoading}
            bgColor="bg-purple-600"
            onPress={() => formikRef.current?.handleSubmit()}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
