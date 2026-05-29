import { useAppAlert } from "@/app/context/AlertContext";
import CustomButton from "@/components/custom/CustomButton";
import DynamicFormSection from "@/components/custom/DynamicFormSection";
import {
  createProduct,
  getSingleProduct,
  updateProduct,
} from "@/store/slices/productSlice";
import {
  getAdminId,
  getbusinessId,
  getImageUrl,
  prepareFile,
  productEnums,
} from "@/utility/siteConfig";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Formik } from "formik";
import React, { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";

const itemBasicFields = [
  { name: "name", label: "Item Name", type: "text" },
  {
    name: "item_type",
    label: "Item Type",
    type: "select",
    options: productEnums.itemType,
  },
  { name: "category", label: "Category", type: "text" },
  { name: "subcategory", label: "Subcategory", type: "text" },
  { name: "sku", label: "SKU", type: "text" },
  { name: "barcode", label: "Barcode", type: "text" },
  { name: "slug", label: "Slug", type: "text" },
  { name: "tags", label: "Tags (Comma separated)", type: "text" },
  { name: "description", label: "Description", type: "textarea" },
];

const itemPricingFields = [
  { name: "unit", label: "Unit (e.g., pcs)", type: "text" },
  { name: "unit_value", label: "Unit Value", type: "number" },
  {
    name: "allow_decimal_qty",
    label: "Allow Decimal Quantity",
    type: "select",
    options: productEnums.yesNo,
  },
  { name: "min_price", label: "Min Price", type: "number" },
  { name: "max_price", label: "Max Price", type: "number" },
  {
    name: "price_type",
    label: "Price Type",
    type: "select",
    options: productEnums.priceType,
  },
  {
    name: "default_discount_percentage",
    label: "Default Discount (%)",
    type: "number",
  },
  {
    name: "is_negotiable",
    label: "Is Negotiable",
    type: "select",
    options: productEnums.yesNo,
  },
  { name: "currency", label: "Currency", type: "text" },
];

const itemTaxAndInventoryFields = [
  {
    name: "is_taxable",
    label: "Is Taxable",
    type: "select",
    options: productEnums.yesNo,
  },
  {
    name: "tax_type",
    label: "Tax Type",
    type: "select",
    options: productEnums.taxType,
  },
  { name: "gst_percentage", label: "GST (%)", type: "number" },
  { name: "hsn_code", label: "HSN Code", type: "text" },
  { name: "sac_code", label: "SAC Code", type: "text" },
  { name: "cess_percentage", label: "Cess (%)", type: "number" },
  {
    name: "price_includes_tax",
    label: "Price Includes Tax",
    type: "select",
    options: productEnums.yesNo,
  },
  { name: "stock_quantity", label: "Stock Quantity", type: "number" },
  { name: "moq", label: "Minimum Order Quantity (MOQ)", type: "number" },
  { name: "max_order_qty", label: "Max Order Quantity", type: "number" },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: productEnums.status,
  },
  {
    name: "is_active",
    label: "Is Active",
    type: "select",
    options: productEnums.yesNo,
  },
];

const itemMediaAndSearchFields = [
  { name: "primary_image", label: "Primary Image", type: "image" },
  { name: "secondary_media", label: "Secondary Media", type: "multi_file" },
  {
    name: "search_tags",
    label: "Search Tags",
    type: "multi-text",
    placeholder: "Type and enter",
  },
  {
    name: "search_keywords",
    label: "Search Keywords",
    type: "multi-text",
    placeholder: "Type and enter",
  },
  {
    name: "search_synonyms",
    label: "Search Synonyms",
    type: "multi-text",
    placeholder: "Type and enter",
  },
];

const itemAttributeFields = [
  { name: "attributes.color", label: "Color", type: "text" },
  { name: "attributes.material", label: "Material", type: "text" },
  { name: "attributes.weight", label: "Weight", type: "text" },
  { name: "attributes.brand", label: "Brand", type: "text" },
];

// --- Helpers ---

const buildInitialValues = (fields: any[]) => {
  const obj: any = {};
  fields.forEach((f) => {
    if (f.name.includes(".")) return;
    if (f.type === "select") obj[f.name] = "";
    else if (f.type === "image" || f.type === "file" || f.type === "multi_file")
      obj[f.name] = null;
    else if (f.type === "multi-text") obj[f.name] = [];
    else obj[f.name] = "";
  });
  return obj;
};

const CreateProduct = () => {
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();

  const { id, mode } = useLocalSearchParams<{
    id?: string;
    mode?: "create" | "edit" | "view";
  }>();
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { singleItem } = useSelector(
    (state: any) => state.product || { singleItem: null },
  );

  console.log(singleItem, "eeeeeeeeeeeeeeeeeeeee");

  useEffect(() => {
    if ((isEdit || isView) && id) {
      dispatch(getSingleProduct(id));
    }
  }, [dispatch, id, isEdit, isView]);

  /* -------------------- Initial Values -------------------- */
  const initialValues =
    isEdit || isView
      ? {
          ...singleItem,

          allow_decimal_qty: Number(singleItem?.allow_decimal_qty ?? 0),
          is_negotiable: Number(singleItem?.is_negotiable ?? 0),
          is_taxable: Number(singleItem?.is_taxable ?? 1),
          price_includes_tax: Number(singleItem?.price_includes_tax ?? 0),
          is_active: Number(singleItem?.is_active ?? 1),

          search_tags:
            singleItem?.search_tags && singleItem.search_tags !== "null"
              ? singleItem.search_tags.split(",")
              : [],

          search_keywords:
            singleItem?.search_keywords && singleItem.search_keywords !== "null"
              ? singleItem.search_keywords.split(",")
              : [],

          search_synonyms:
            singleItem?.search_synonyms && singleItem.search_synonyms !== "null"
              ? singleItem.search_synonyms.split(",")
              : [],

          secondary_media: (() => {
            try {
              const media =
                singleItem?.secondary_media &&
                singleItem.secondary_media !== "null"
                  ? JSON.parse(singleItem.secondary_media)
                  : [];

              return media.map((filePath: string, index: number) => ({
                uri: getImageUrl(filePath),
                name: filePath.split("/").pop() || `image-${index}.png`,
                type: "image/png",
              }));
            } catch (error) {
              console.log("secondary_media parse error", error);
              return [];
            }
          })(),

          attributes: (() => {
            try {
              return typeof singleItem?.attributes === "string"
                ? JSON.parse(singleItem.attributes)
                : singleItem?.attributes || {};
            } catch (e) {
              console.log("attributes parse error", e);

              return {
                color: "",
                material: "",
                weight: "",
                brand: "",
              };
            }
          })(),

          primary_image: singleItem?.primary_image
            ? {
                uri: getImageUrl(singleItem.primary_image),
                name: "product.png",
                type: "image/png",
              }
            : null,
        }
      : {
          ...buildInitialValues(itemBasicFields),
          ...buildInitialValues(itemPricingFields),
          ...buildInitialValues(itemTaxAndInventoryFields),
          ...buildInitialValues(itemMediaAndSearchFields),

          item_type: "goods",
          price_type: "fixed",
          tax_type: "taxable",

          currency: "INR",
          // unit_value: 1,

          allow_decimal_qty: 0,
          is_negotiable: 1,
          is_taxable: 1,
          price_includes_tax: 0,
          is_active: 1,

          //  status: "active",

          // display_price: 1,

          attributes: {
            color: "",
            material: "",
            weight: "",
            brand: "",
          },
        };

  /* -------------------- Form Data Converter -------------------- */
  const toFormData = (payload: any) => {
    const formData = new FormData();

    const appendData = (key: string, value: any) => {
      if (value === null || value === undefined || value === "") return;

      // Handles File Objects (Web)
      if (typeof File !== "undefined" && value instanceof File) {
        formData.append(key, value);
        return;
      }

      if (value?.uri && value?.name) {
        formData.append(key, value as any);
        return;
      }

      if (Array.isArray(value)) {
        value.forEach((val, index) => {
          if (val?.uri) {
            formData.append(`${key}[]`, {
              uri: val.uri,
              name: val.name || `file-${index}.jpg`,
              type: val.type || "image/jpeg",
            } as any);
          } else {
            formData.append(`${key}[]`, val);
          }
        });
        return;
      }

      // Handles nested objects like attributes[color]
      if (typeof value === "object" && !value.uri) {
        Object.entries(value).forEach(([subKey, subValue]) => {
          if (subValue !== null && subValue !== "") {
            formData.append(`${key}[${subKey}]`, String(subValue));
          }
        });
        return;
      }

      formData.append(key, String(value));
    };

    Object.entries(payload).forEach(([key, value]: any) => {
      appendData(key, value);
    });

    return formData;
  };

  const appendFiles = async (fd: FormData, files: any[]) => {
    if (!files?.length) return;

    for (const pickedFile of files) {
      const file: any = await prepareFile(pickedFile);

      if (file) {
        console.log("Appending secondary_media[]", file);
        fd.append("secondary_media[]", file);
      }
    }
  };

  /* -------------------- Submit Handler -------------------- */
  const handleSubmitItem = async (values: any, resetForm: () => void) => {
    const ADMIN_ID = await getAdminId();
    const businessId = await getbusinessId();

    const primaryImage = await prepareFile(values.primary_image);

    const payload: any = {
      ...values,
      admin_id: ADMIN_ID,
      business_id: businessId,

      ...(primaryImage && {
        primary_image: primaryImage,
      }),

      allow_decimal_qty: parseInt(String(values.allow_decimal_qty || 0)),
      is_negotiable: parseInt(String(values.is_negotiable || 0)),
      is_taxable: parseInt(String(values.is_taxable || 0)),
      price_includes_tax: parseInt(String(values.price_includes_tax || 0)),
      is_active: parseInt(String(values.is_active || 0)),

      stock_quantity: parseInt(String(values.stock_quantity || 0)),
      moq: parseInt(String(values.moq || 0)),
      max_order_qty: parseInt(String(values.max_order_qty || 0)),

      unit_value: Number(values.unit_value || 0),
      min_price: Number(values.min_price || 0),
      max_price: Number(values.max_price || 0),

      display_price: 1,
      sort_order: 1,
    };
    const formData = toFormData(payload);
    await appendFiles(
      formData,
      Array.isArray(values.secondary_media) ? values.secondary_media : [],
    );

    const res =
      isEdit && id
        ? await dispatch(updateProduct({ id, payload: formData }))
        : await dispatch(createProduct(formData));

    if (res?.meta?.requestStatus === "fulfilled") {
      showAlert({
        type: "success",
        message: isEdit
          ? "Item updated successfully"
          : "Item created successfully",
        onClose: () => (isEdit ? router.replace("/dashboard") : resetForm()),
      });
    } else {
      showAlert({
        type: "error",
        message:
          res?.payload?.message || res?.payload || "Something went wrong",
      });
    }
  };

  return (
    <ScrollView className="flex-1">
      <View className="max-w-7xl mx-auto p-4 sm:p-0 sm:pt-6">
        {/* HEADER */}
        <View className="flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <View>
            <Text className="text-2xl font-semibold text-gray-900">
              {isView
                ? "View Product"
                : isEdit
                  ? "Edit Product"
                  : "Create Product"}
            </Text>
            <View className="flex-row items-center gap-2 mt-1">
              <Ionicons name="home-outline" size={16} color="#2563eb" />
              <Text className="text-blue-600">
                Inventory / {isView ? "View" : isEdit ? "Edit" : "Create"}
              </Text>
            </View>
          </View>
          <CustomButton
            title="Back to List"
            iconName="arrow-back"
            gradient
            onPress={() => router.replace("/dashboard")}
          />
        </View>

        <Formik
          key={`${id}-${mode}`}
          enableReinitialize
          initialValues={initialValues}
          onSubmit={(values, { resetForm }: any) => {
            handleSubmitItem(values, resetForm);
          }}
        >
          {({ values, setFieldValue, handleSubmit }: any) => {
            return (
              <View className="bg-white rounded-xl p-4 sm:p-6 shadow-md mb-10">
                <DynamicFormSection
                  title="Basic Details"
                  fields={itemBasicFields}
                  values={values}
                  setFieldValue={setFieldValue}
                  disabled={isView}
                />

                <DynamicFormSection
                  title="Pricing Structure"
                  fields={itemPricingFields}
                  values={values}
                  setFieldValue={setFieldValue}
                  disabled={isView}
                />

                <DynamicFormSection
                  title="Tax & Inventory"
                  fields={itemTaxAndInventoryFields}
                  values={values}
                  setFieldValue={setFieldValue}
                  disabled={isView}
                />

                <DynamicFormSection
                  title="Product Attributes"
                  fields={itemAttributeFields}
                  values={values}
                  setFieldValue={(field: string, value: any) => {
                    if (field.startsWith("attributes.")) {
                      const key = field.split(".")[1];
                      setFieldValue("attributes", {
                        ...values.attributes,
                        [key]: value,
                      });
                    } else {
                      setFieldValue(field, value);
                    }
                  }}
                  disabled={isView}
                />

                <DynamicFormSection
                  title="Media & Search Optimization"
                  fields={itemMediaAndSearchFields}
                  values={values}
                  setFieldValue={setFieldValue}
                  disabled={isView}
                />

                {!isView && (
                  <View className="flex-row justify-end gap-4 mt-8 pt-4 border-t border-gray-100">
                    <CustomButton
                      title="Cancel"
                      onPress={() =>
                        showAlert({ type: "info", message: "Form reset" })
                      }
                    />
                    <CustomButton
                      title={isEdit ? "Update Item" : "Create Item"}
                      gradient
                      onPress={handleSubmit}
                    />
                  </View>
                )}
              </View>
            );
          }}
        </Formik>
      </View>
    </ScrollView>
  );
};

export default CreateProduct;
