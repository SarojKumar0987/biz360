import { useAppAlert } from "@/app/context/AlertContext";
import CustomButton from "@/components/custom/CustomButton";
import DynamicFormSection from "@/components/custom/DynamicFormSection";
import {
  createManualPurchaseInvoice,
  getSinglePurchaseInvoice,
  updateManualPurchaseInvoice,
} from "@/store/slices/purchaseInvoiceSlice";
import { getAdminId } from "@/utility/siteConfig";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Formik } from "formik";
import React, { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";

/* ---------------- helpers ---------------- */

const buildInitialValues = (fields: any[]) => {
  const obj: any = {};
  fields.forEach((f) => (obj[f.name] = ""));
  return obj;
};

const parseDate = (value?: string | null) => {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
};

const toFormData = (payload: any) => {
  const fd = new FormData();

  Object.entries(payload).forEach(([k, v]: any) => {
    if (v === null || v === undefined) return;

    if (v instanceof Date) {
      fd.append(k, v.toISOString().split("T")[0]);
      return;
    }

    fd.append(k, String(v));
  });

  return fd;
};

/* ---------------- fields ---------------- */

export const purchaseInvoiceFields = [
  { name: "purchase_invoice_number", label: "Invoice Number", type: "text" },
  {
    name: "source_platform",
    label: "Source Platform",
    type: "select",
    options: [
      { label: "MANUAL", value: "MANUAL" },
      { label: "BIZ360", value: "BIZ360" },
      { label: "BHARAT_CONNECT", value: "BHARAT_CONNECT" },
    ],
  },

  { name: "invoice_date", label: "Invoice Date", type: "date" },
  { name: "due_date", label: "Due Date", type: "date" },

  { name: "credit_period_days", label: "Credit Period (Days)", type: "number" },

  { name: "subtotal", label: "Subtotal", type: "number" },
  { name: "tax_amount", label: "Tax Amount", type: "number" },
  { name: "total_amount", label: "Total Amount", type: "number" },

  {
    name: "payment_status",
    label: "Payment Status",
    type: "select",
    options: [
      { label: "Unpaid", value: "UNPAID" },
      { label: "Paid", value: "PAID" },
    ],
  },

  {
    name: "current_status",
    label: "Current Status",
    type: "select",
    options: [
      { label: "DRAFT", value: "DRAFT" },
      { label: "RECEIVED", value: "RECEIVED" },
      { label: "ACCEPTED", value: "ACCEPTED" },
      { label: "REJECTED", value: "REJECTED" },
      { label: "CANCELLED", value: "CANCELLED" },
    ],
  },

  {
    name: "rejection_reason",
    label: "Rejection Reason",
    type: "textarea",
  },
];

/* ---------------- component ---------------- */

const CreateManualPurchaseInvoice = () => {
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();

  const { id, mode } = useLocalSearchParams<any>();

  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { loading, draftList, singlePurchaseInvoice } = useSelector(
    (state: any) => state.purchaseInvoice,
  );

  useEffect(() => {
    if ((isEdit || isView) && id) dispatch(getSinglePurchaseInvoice(id));
  }, [id]);

  const initialValues =
    isEdit || isView
      ? {
          ...buildInitialValues(purchaseInvoiceFields),
          ...singlePurchaseInvoice,
          invoice_date: parseDate(singlePurchaseInvoice?.invoice_date),
          due_date: parseDate(singlePurchaseInvoice?.due_date),
        }
      : buildInitialValues(purchaseInvoiceFields);

  const handleSubmit = async (values: any, resetForm: () => void) => {
    const ADMIN_ID = await getAdminId();

    const payload = {
      ...values,
      admin_id: ADMIN_ID,
    };

    const formData = toFormData(payload);

    const res =
      isEdit && id
        ? await dispatch(updateManualPurchaseInvoice({ id, payload: formData }))
        : await dispatch(createManualPurchaseInvoice(formData));

    if (res?.meta?.requestStatus === "fulfilled") {
      showAlert({
        type: "success",
        message: isEdit
          ? "Purchase Invoice Updated"
          : "Purchase Invoice Created",
        onClose: () =>
          isEdit ? router.replace("/dashboard/chat-screen") : resetForm(),
      });
    } else {
      const errorMsg =
        res?.payload?.message ||
        res?.payload?.errors?.rejection_reason?.[0] ||
        "Something went wrong";

      showAlert({
        type: "error",
        message: String(errorMsg),
      });
    }
  };

  return (
    <ScrollView className="flex-1">
      <View className="max-w-7xl mx-auto">
        {/* Header */}
        <View className="flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-2xl font-semibold">
              {isView
                ? "View Purchase Invoice"
                : isEdit
                  ? "Edit Purchase Invoice"
                  : "Create Purchase Invoice"}
            </Text>

            <View className="flex-row items-center gap-2 mt-1">
              <Ionicons name="home-outline" size={16} color="#2563eb" />
              <Text className="text-blue-600">Purchase Invoice</Text>
            </View>
          </View>

          <CustomButton
            title="Back"
            iconName="arrow-back"
            gradient
            // onPress={() => router.replace()}
          />
        </View>

        <Formik
          enableReinitialize
          initialValues={initialValues}
          onSubmit={(v, { resetForm }) => handleSubmit(v, resetForm)}
        >
          {({ values, setFieldValue, handleSubmit }) => (
            <View className="bg-white rounded-xl p-6 shadow">
              <DynamicFormSection
                title="Invoice Details"
                fields={purchaseInvoiceFields}
                values={values}
                setFieldValue={setFieldValue}
                disabled={isView}
              />

              {!isView && (
                <View className="flex-row justify-end gap-4 mt-6">
                  <CustomButton
                    title={isEdit ? "Update Invoice" : "Create Invoice"}
                    gradient
                    onPress={handleSubmit}
                  />
                </View>
              )}
            </View>
          )}
        </Formik>
      </View>
    </ScrollView>
  );
};

export default CreateManualPurchaseInvoice;
