import { useAppAlert } from "@/app/context/AlertContext";
import CustomButton from "@/components/custom/CustomButton";
import ScreenLoader from "@/components/custom/ScreenLoader";
import { ImageFile } from "@/components/formsComponents/FormImagePicker";
import { RootState } from "@/store";
import {
  createInvoicePreference,
  updateInvoicePreference,
} from "@/store/slices/createInvoicePreferenceSlice";
import {
  clearBusinessData,
  getBusinessDataByBusinessId,
} from "@/store/slices/getBusinessDataByBusinessIdSlice";
import { getInvoicePreferenceSingle } from "@/store/slices/getInvoicePrefrenceSingleSlice";
import { getMasterHsnSac } from "@/store/slices/masterHsnSacSlice";
import { getbusinessId, prepareFile } from "@/utility/siteConfig";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Formik } from "formik";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import BankingDetailsSection from "../components/invoiceSetting/BankingDetailsSection";
import {
  bankDetailsFields,
  invoiceConfigFields,
  invoiceFotterFields,
  validationSchema,
} from "../components/invoiceSetting/invoiceFields";
import InvoiceFooterSection from "../components/invoiceSetting/InvoiceFooterSection";
import InvoicingConfigurationSection from "../components/invoiceSetting/InvoicingConfigurationSection";
import InvoicingIdentityCard from "../components/invoiceSetting/InvoicingIdentityCard";
import PreferredTaxationCode from "../components/invoiceSetting/preferredTaxationCode";

/* initialValues builder */
const buildInitialValues = (fields: any[]) => {
  const obj: any = {};
  fields.forEach((f) => {
    obj[f.name] = f.type === "file" ? null : "";
  });
  return obj;
};

const initialValues = {
  business_id: "",
  businessName: "",
  gstin: "",
  placeOfSupply: "",
  business_contact: "",
  business_email: "",
  business_address: "",
  business_logo: null as ImageFile | null,
  hsn_sac: [],
  // ...buildInitialValues(invoiceIdentityFields),
  ...buildInitialValues(invoiceConfigFields),
  ...buildInitialValues(bankDetailsFields),
  ...buildInitialValues(invoiceFotterFields),
};

const InvoicePreference = () => {
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const { profile, loading, error } = useSelector(
    (state: RootState) => state.businessDataByBusinessId,
  );
  const [isLoading, setIsLoading] = React.useState(false);
  const [invoicePreference, setInvoicePreference] = React.useState<any>(null);

  const [prefillSource, setPrefillSource] = React.useState<
    "invoice" | "profile" | null
  >(null);

  React.useEffect(() => {
    handleNewInvoice();
    return () => dispatch(clearBusinessData());
  }, []);

  React.useEffect(() => {
    if (!formikRef.current) return;

    /* ================= INVOICE PREFILL ================= */
    if (prefillSource === "invoice" && invoicePreference) {
      formikRef.current.setValues({
        ...initialValues,

        // identity
        business_id: invoicePreference.business_id ?? "",
        businessName: invoicePreference.business_name ?? "",
        gstin: invoicePreference.gstin ?? "",
        // placeOfSupply: invoicePreference.place_of_supply ?? "",
        business_contact: invoicePreference.business_contact ?? "",
        business_email: invoicePreference.business_email ?? "",
        business_address: invoicePreference.business_address ?? "",

        business_logo: invoicePreference.business_logo_url ?? null,

        // hsn
        // hsn_sac: invoicePreference.hsn_sac ?? [],
        hsn_sac: Array.isArray(invoicePreference.hsn_sac)
          ? invoicePreference.hsn_sac
          : typeof invoicePreference.hsn_sac === "string"
            ? JSON.parse(invoicePreference.hsn_sac)
            : [],

        // invoice config
        invoice_prefix: invoicePreference.invoice_prefix ?? "",
        invoice_number: String(invoicePreference.invoice_number ?? ""),
        increment_invoice: invoicePreference.increment_invoice ? 1 : 0,
        credit_period: String(invoicePreference.credit_period ?? ""),
        calculate_due_date: invoicePreference.calculate_due_date ? 1 : 0,
        backdated_invoice: invoicePreference.backdated_invoice ? 1 : 0,
        invoice_template: String(invoicePreference.invoice_template ?? ""),
        paper_size: invoicePreference.paper_size ?? "",
        qr_code: invoicePreference.qr_code ? 1 : 0,
        eway_bill: invoicePreference.eway_bill ? 1 : 0,
        e_invoice: invoicePreference.e_invoice ? 1 : 0,
        tally_sync_enabled: invoicePreference.tally_sync_enabled ? 1 : 0,

        // bank
        bank_details:
          typeof invoicePreference.bank_details === "string"
            ? (JSON.parse(invoicePreference.bank_details).bank_name ?? "")
            : (invoicePreference.bank_details?.bank_name ?? ""),
        show_bank_details: invoicePreference.show_bank_details ? 1 : 0,
        payment_label: invoicePreference.payment_label ?? "",

        // footer
        signatory_name: invoicePreference.signatory_name ?? "",
        show_signatory_name: invoicePreference.show_signatory_name ? 1 : 0,
        show_signatory_sign: invoicePreference.show_signatory_sign ? 1 : 0,
        terms_conditions: invoicePreference.terms_conditions ?? "",
        invoice_notes: invoicePreference.invoice_notes ?? "",
        signatory_sign: invoicePreference.signatory_sign_url ?? null,
      });
    }

    /* ================= PROFILE PREFILL (unchanged) ================= */
    if (prefillSource === "profile" && profile) {
      formikRef.current.setValues({
        ...initialValues,
        business_id: profile.business_id || "",
        businessName: profile.business_name || "",
        gstin: profile.gstin || "",
        placeOfSupply: "",
        business_contact: profile.bank_linked_mobile
          ? String(profile.bank_linked_mobile)
          : "",
        business_email: profile.primary_email || "",
        business_address: profile.primary_address
          ? formatAddressForEdit(
            Object.values(profile.primary_address).join(),
          )
          : "",
        business_logo: profile.business_logo_url ?? null,
        bank_details: profile.primary_bank_name ?? "",
      });
    }
  }, [prefillSource, invoicePreference, profile]);

  const fetchBusinessData = async (businessId: string) => {
    const res: any = await dispatch(getBusinessDataByBusinessId(businessId));

    if (res.meta.requestStatus !== "fulfilled") {
      showAlert({
        type: "error",
        message: res?.payload || "Failed to fetch business data",
      });
    }
  };

  const getMasterHsnHac = async () => {
    setIsLoading(true);
    try {
      const res: any = await dispatch(getMasterHsnSac());

      if (res.meta.requestStatus === "fulfilled") {
      } else {
        showAlert({
          type: "error",
          message: res?.payload || "Failed to fetch MasterHsnHac data",
        });
      }
    } catch (err) {
      showAlert({
        type: "error",
        message: "Failed to fetch MasterHsnHac data",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewInvoice = async () => {
    await getMasterHsnHac();
    const businessId = await getbusinessId();
    if (!businessId) {
      showAlert({
        type: "error",
        message: "Please register your business first",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await dispatch(
        getInvoicePreferenceSingle(businessId),
      ).unwrap();
      if (response.status) {
        if (response.data.length == 0) {
          setPrefillSource("profile");
          fetchBusinessData(businessId);
          return;
        } else {
          setPrefillSource("invoice");
          setInvoicePreference(response.data);
        }
      } else {
        showAlert({
          type: "error",
          message: response.message || "Failed to fetch prefrence data",
        });
      }
    } catch (err) {
      showAlert({
        type: "error",
        message: "Failed to fetch prefrence data",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatAddressForEdit = (address?: string) => {
    if (!address) return "";

    const parts = address.split(",").map(part => part.trim());

    if (parts.length < 6) return address; // fallback safety

    const [
      city,
      state,
      pin_code,
      address_line_1,
      address_line_2,
      address_line_3,
    ] = parts;

    const ordered = [
      address_line_1,
      address_line_2,
      address_line_3 !== "NA" ? address_line_3 : null,
      city,
      state,
      pin_code,
    ].filter(Boolean);

    return ordered.join(", ");
  };


  const formikRef = React.useRef<any>(null);

  const { loading: isSubmitting } = useSelector(
    (state: RootState) => state.createInvoicePreferenceSlice,
  );

  const toFormData = (payload: any) => {
    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]: any) => {
      if (value === null || value === undefined || value === "") return;

      if (Array.isArray(value)) {
        formData.append(key, JSON.stringify(value));
        return;
      }

      if (value instanceof File || value?.uri) {
        formData.append(key, value as any);
        return;
      }

      if (typeof value === "object") {
        formData.append(key, JSON.stringify(value));
        return;
      }

      formData.append(key, String(value));
    });

    return formData;
  };

  const handleCreateInvoicePreference = async (
    values: any,
    setSubmitting: (isSubmitting: boolean) => void,
    // resetForm: () => void
  ) => {
    try {
      const businessLogo = await prepareFile(values.business_logo);
      const signatorySign = await prepareFile(values.signatory_sign);
      let bankDetails;
      if (prefillSource === "profile" && profile) {
        bankDetails = {
          bank_name: profile.primary_bank_name,
          account_number: profile.primary_bank_account_no,
          ifsc: profile.primary_bank_ifsc,
        };
      } else {
        bankDetails =
          typeof invoicePreference.bank_details === "string"
            ? JSON.parse(invoicePreference.bank_details)
            : invoicePreference.bank_details;
      }

      const payload = {
        ...values,
        business_id: values.business_id,
        business_logo: businessLogo,
        signatory_sign: signatorySign,
        bank_details: bankDetails,
      };

      const formData = toFormData(payload);
      let response;

      if (prefillSource === "invoice") {
        response = await dispatch(updateInvoicePreference(formData)).unwrap();
      } else {
        response = await dispatch(createInvoicePreference(formData)).unwrap();
      }

      // const response = await dispatch(
      //   createInvoicePreference(formData)
      // ).unwrap();

      if (response.status) {
        showAlert({
          type: "success",
          message: response?.message || "Preference created successfully",
          onConfirm: () => {
            // resetForm();
            router.replace("/dashboard/sales-invoices");
          },
        });
      } else {
        showAlert({
          type: "error",
          message: response?.message || "Preference created error",
        });
      }
    } catch (error: any) {
      showAlert({
        type: "error",
        message:
          typeof error === "string"
            ? error
            : "Failed to create invoice preference",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView className="flex-1">
      <ScreenLoader
        visible={isLoading || loading || isSubmitting}
        text="Please wait..."
      />
      <View className="max-w-7xl mx-auto ">
        {/* HEADER */}
        <View className="flex-col sm:flex-row justify-between sm:justify-between sm:items-center gap-4 mb-6">
          <View>
            <Text className="text-2xl font-semibold text-gray-900">
              Invoicing Preferences
            </Text>

            <View className="flex-row items-center gap-2 mt-1">
              <Ionicons name="home-outline" size={16} color="#2563eb" />
              <Text className="text-blue-600">
                Setting / Invoicing Preferences
              </Text>
            </View>
          </View>

          <CustomButton
            title="Back"
            iconName="arrow-back"
            gradient
            onPress={() => router.back()}
          />
        </View>

        <Formik
          validationSchema={validationSchema}
          innerRef={formikRef}
          initialValues={initialValues}
          enableReinitialize
          // onSubmit={(values) => console.log(values)}
          onSubmit={(values, { setSubmitting }) =>
            handleCreateInvoicePreference(values, setSubmitting)
          }
        >
          {({
            values,
            handleChange,
            setFieldValue,
            handleSubmit,
            handleBlur,
            touched,
            errors,
          }) => (
            <View className="bg-white rounded-xl p-4 sm:p-6 shadow-md">
              {/* <InvoicingIdentitySection
                fields={invoiceIdentityFields}
                values={values}
                handleChange={handleChange}
                setFieldValue={setFieldValue}
              /> */}

              <InvoicingIdentityCard
                values={values}
                onChange={(key, value) => {
                  setFieldValue(key, value);
                }}
                handleBlur={handleBlur}
                touched={touched}
                errors={errors}
              />

              <InvoicingConfigurationSection
                fields={invoiceConfigFields}
                values={values}
                handleChange={handleChange}
                setFieldValue={setFieldValue}
                handleBlur={handleBlur}
                touched={touched}
                errors={errors}
              />

              <PreferredTaxationCode
                value={values.hsn_sac}
                onChange={(list: any) => {
                  setFieldValue("hsn_sac", list);
                  console.log("Selected HSN/SAC:", list);
                }}
                touched={touched}
                errors={errors}
              />

              <BankingDetailsSection
                fields={bankDetailsFields}
                values={values}
                handleChange={handleChange}
                setFieldValue={setFieldValue}
                handleBlur={handleBlur}
                touched={touched}
                errors={errors}
              />

              <InvoiceFooterSection
                fields={invoiceFotterFields}
                values={values}
                handleChange={handleChange}
                setFieldValue={setFieldValue}
                handleBlur={handleBlur}
                touched={touched}
                errors={errors}
              />

              <View className="flex-col sm:flex-row justify-end gap-4 ">
                <CustomButton
                  title={
                    prefillSource === "invoice"
                      ? "Update Preferences"
                      : "Save Preferences"
                  }
                  gradient
                  onPress={handleSubmit}
                />
                <CustomButton title="Cancel" />
              </View>
            </View>
          )}
        </Formik>
      </View>
    </ScrollView>
  );
};

export default InvoicePreference;
