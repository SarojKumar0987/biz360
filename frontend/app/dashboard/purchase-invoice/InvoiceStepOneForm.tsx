import { useAppAlert } from "@/app/context/AlertContext";
import AutocompleteInput from "@/app/dashboard/components/AutocompleteInput";
import {
  buildInvoicePayload,
  clearCustomerForm,
  mapExistingCustomer,
  mapNewCustomer,
} from "@/app/hooks/invoiceFormHelpers";
import { useInvoiceCustomerSearch } from "@/app/hooks/useInvoiceCustomerSearch";
import IconTextButton from "@/components/custom/IconTextButton";
import CustomDatePicker from "@/components/formsComponents/CustomDatePicker";
import FormRadioGroup from "@/components/formsComponents/FormRadioGroup";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import SingleSearchSelectInput from "@/components/formsComponents/SingleSearchSelectInput";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import { createInvoiceDraft } from "@/store/slices/createInvoiceSlice";
import { getPurchaseInvoiceDraft } from "@/store/slices/getInvoiceDraftSlice";
import { clearPrograms, getPrograms } from "@/store/slices/getProgramsSlice";
import {
  calculateDueDate,
  getInvoiceNumberConfig,
} from "@/utility/commonMethod";
import { City, State } from "country-state-city";
import { router, useLocalSearchParams } from "expo-router";
import { Formik } from "formik";
import React, { useEffect, useMemo, useRef } from "react";
import { FlatList, Text, useWindowDimensions, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import CustomerInfoCard from "../sales-invoices/components/InvoiceAddressComponents/CustomerInfoCard";
import ModalHeader from "../sales-invoices/components/modal/ModalHeader";

const initialValues = {
  invoiceDate: new Date(),
  dueDate: null,
  invoiceNumber: "",
  preferredProgram: "",
  gstinSearch: "",
  customerType: "notExisting",
  customerName: "",
  customerGSTIN: "",
  b2bID: "",
  address: "",
  landmark: "",
  pinCode: "",
  city: "",
  email: "",
  phoneNumber: "",
  state: "",
  customerAddress: "",
  addressType: "",
};

type InvoiceStepOneValues = typeof initialValues;

const InvoiceStepOneForm = ({
  onSubmit,
  onClose,
  type = "sales",
  validationSchema,
  invPrefData,
  loading,
  setLoading,
  apiErrorMessage,
  setApiErrorMessage,
}: {
  onSubmit: (v: InvoiceStepOneValues) => void;
  onClose: () => void;
  invPrefData?: any;
  validationSchema?: any;
  type?: "sales" | "purchase";
  loading?: boolean;
  setLoading?: (v: boolean) => void;
  apiErrorMessage?: string;
  setApiErrorMessage?: (msg: string) => void;
}) => {
  const dispatch = useDispatch<any>();
  const formikRef = useRef<any>(null);
  const { showAlert } = useAppAlert();
  const formikValuesRef = useRef<any>({});
  const formikErrorsRef = useRef<any>({});
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const [gstinSearch, setInvoiceGstinSearch] = React.useState("");
  // const [apiErrorMessage, setApiErrorMessage] = React.useState("");
  const [isAddressEdit, setAddressEdit] = React.useState(false);
  const [selectedCustomer, setSelectedCustomer] = React.useState<any>(null);

  const [customerAddressData, setCustomerAddressData] = React.useState<any>([]);

  const [addressType, setAddressType] = React.useState("");
  const { programs } = useSelector((state: any) => state.getPrograms);

  const invoiceConfig = getInvoiceNumberConfig({
    latestInvoiceNumber: invPrefData?.latest_invoice_number,
    incrementInvoice: invPrefData?.invoice_preference?.increment_invoice,
    invoicePrefix: invPrefData?.invoice_preference?.invoice_prefix,
  });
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

  const params = useLocalSearchParams();
  const id = params?.id as string | undefined;

  useEffect(() => {
    if (id && type === "purchase") {
      dispatch(getPurchaseInvoiceDraft(id));
      setAddressEdit(true);
    }
  }, [id, type, dispatch]);

  const { invoice } = useSelector((state: any) => state.getInvoiceDraft);

  React.useEffect(() => {
    dispatch(getPrograms());
    return () => dispatch(clearPrograms());
  }, [dispatch]);

  const programOptions = useMemo(() => {
    return (programs || []).map((p: any) => ({
      label: p.program_name,
      value: p.program_id,
    }));
  }, [programs]);

  const getFormattedInvoiceNumber = (prefData: any) => {
    if (!prefData) return "";
    const prefix = prefData?.invoice_preference?.invoice_prefix ?? "";
    const number = prefData?.invoice_preference?.invoice_number ?? "";

    if (!prefix && !number) return "";

    return `${prefix}/${number}`;
  };

  const computedInitialValues = useMemo(
    () => ({
      ...initialValues,
      invoiceNumber: invPrefData?.invoice_preference?.increment_invoice
        ? getFormattedInvoiceNumber(invPrefData)
        : "",
    }),
    [invPrefData],
  );

  const clearCustomerFields = (setFieldValue: any) => {
    setInvoiceGstinSearch("");
    clearCustomerForm(setFieldValue, dispatch);
  };

  const handleCustomerSelect = (item: any, values: InvoiceStepOneValues) => {
    if (values.customerType === "notExisting") {
      mapNewCustomer(item, values);
    } else {
      mapExistingCustomer(item, values, type);
    }

    if (values.customerType === "existing" && type === "purchase") {
      setAddressEdit(true);
    }

    setSelectedCustomer(item);
    setInvoiceGstinSearch("");
    clear();
  };

  const {
    searchList,
    searchMessage,
    errorMessage,
    searchCustomerHandler,
    clear,
  } = useInvoiceCustomerSearch(type);

  const handleBcInvitation = async () => {
    showAlert({
      type: "bc-invitation",
      message: "Invite Your Counterparty to Bharat Connect for business", // Add Buyer as Counterparty to Bharat Connect for business
      onConfirm: () => console.log("Will be update after B2b Id get"),
      onClose: () => {
        {
          router.replace("/dashboard/add-item-invoice");
        }
      },
    });
  };

  const handleCreateInvoice = async (values: InvoiceStepOneValues) => {
    const payload = buildInvoicePayload(values, invPrefData);

    try {
      const res: any = await dispatch(createInvoiceDraft(payload as any));
      if (res?.meta?.requestStatus === "rejected") {
        setApiErrorMessage?.(
          res?.payload?.message || "Failed to create invoice",
        );

        return;
      }

      if (res?.payload?.message === "Customer already exists") {
        setApiErrorMessage?.(
          res?.payload?.message || "Customer already exists",
        );
        return;
      } else {
        showAlert({
          type: "Success",
          message: res?.payload?.message || "Invoice created successfully",
          onConfirm: () => handleBcInvitation(),
        });
      }
      onClose();
    } catch {
      showAlert({
        type: "error",
        message: "Unexpected error occurred",
      });
      onClose();
    }
  };

  const clearAddressData = (setFieldValue: any) => {
    ["address", "state", "pinCode", "landmark"].forEach((f) =>
      setFieldValue(f, ""),
    );
  };

  return (
    <>
      <ModalHeader
        title={`Create ${
          type === "sales" ? "Invoice" : "Purchase Invoice"
        } : Step 1`}
        onClose={onClose}
      />
      <Formik
        innerRef={formikRef}
        initialValues={computedInitialValues}
        validationSchema={validationSchema}
        enableReinitialize
        onSubmit={(values) => {
          if (type === "purchase") {
            onSubmit(values);
          } else {
            if (values.customerType == "notExisting") {
              handleCreateInvoice(values);
            } else if (selectedCustomer != null) {
              router.replace("/dashboard/add-item-invoice");
            }
          }
        }}
      >
        {({
          values,
          setFieldValue,
          handleSubmit,
          errors,
          touched,
          setTouched,
        }) => {
          formikValuesRef.current = values;
          formikErrorsRef.current = errors;
          const cityOptions = getCities(values.state);
          React.useEffect(() => {
            if (!invoice || !id) return;
            const {
              seller_info,
              purchase_invoice_number,
              invoice_date,
              due_date,
            } = invoice;
            const sellerInfoWithData = {
              ...seller_info,
              label: `${seller_info?.name} (${seller_info?.gstin})`,
              value: seller_info?.gstin,
            };
            setFieldValue("customerType", "existing");
            setFieldValue("invoiceNumber", purchase_invoice_number);
            setFieldValue("pinCode", seller_info?.pin);
            setFieldValue("invoiceDate", new Date(invoice_date));
            setFieldValue("dueDate", new Date(due_date));
            mapExistingCustomer(seller_info, values, type);
            setSelectedCustomer(sellerInfoWithData);
          }, [invoice]);

          React.useEffect(() => {
            if (
              invPrefData?.invoice_preference?.calculate_due_date &&
              invPrefData?.invoice_preference?.credit_period &&
              values.invoiceDate
            ) {
              setFieldValue(
                "dueDate",
                calculateDueDate(
                  values.invoiceDate,
                  invPrefData.invoice_preference.credit_period,
                ),
              );
            }
          }, [values.invoiceDate, invPrefData]);

          React.useEffect(() => {
            if (invoiceConfig?.invoiceNumber && type === "sales") {
              setFieldValue("invoiceNumber", invoiceConfig.invoiceNumber);
            }
          }, [invoiceConfig]);

          const showExistingCustomer =
            values.customerType === "existing" &&
            selectedCustomer &&
            !isAddressEdit;

          const shouldHideAddressSection = () =>
            !isAddressEdit &&
            values.customerType === "existing" &&
            (addressType === "selected" || addressType === "");

          return (
            <FlatList
              data={[1]}
              keyExtractor={() => "form"}
              keyboardShouldPersistTaps="always"
              showsVerticalScrollIndicator={false}
              removeClippedSubviews={false}
              renderItem={() => (
                <>
                  {/* SubText */}
                  <Text className="text-lg font-normal text-gray-700 mb-4 text-secondary">
                    Please add requisite{" "}
                    {type === "sales" ? "Customer" : "Seller"} details, verify
                    and click on Proceed to next step
                  </Text>

                  {/*  TOP FIELDS */}
                  <View className={`gap-3 ${isMobile ? "" : "flex-row"}`}>
                    {/* Invoice Date */}
                    <View className="flex-1">
                      <CustomDatePicker
                        label="Invoicing date"
                        value={values.invoiceDate}
                        onChange={(val) => setFieldValue("invoiceDate", val)}
                        disablePastDates={
                          invPrefData?.invoice_preference?.backdated_invoice ===
                          false
                        }
                        error={touched.invoiceDate ? errors.invoiceDate : ""}
                      />
                    </View>
                    <View className="flex-1">
                      <CustomDatePicker
                        label="Due date"
                        value={values.dueDate}
                        onChange={(val) => setFieldValue("dueDate", val)}
                        disablePastDates={
                          invPrefData?.invoice_preference?.backdated_invoice ===
                          false
                        }
                        error={touched.dueDate ? errors.dueDate : ""}
                      />
                    </View>

                    {/* Invoice Number */}
                    <View className="flex-1">
                      <FormTextInput
                        disabled={invoiceConfig.isDisabled}
                        label="Invoice Number"
                        placeholder="Enter Invoice Number"
                        value={values.invoiceNumber}
                        onChangeText={(v) => {
                          if (!invoiceConfig.isDisabled) {
                            setFieldValue("invoiceNumber", v);
                          }
                        }}
                        error={
                          touched.invoiceNumber ? errors.invoiceNumber : ""
                        }
                      />
                    </View>

                    {/* Preferred Program */}
                    {type === "sales" && (
                      <View className="flex-1">
                        <FormSelect
                          label="Preferred Program"
                          placeholder="Select Preferred Program"
                          options={programOptions}
                          selectedValue={values.preferredProgram}
                          onValueChange={(val) =>
                            setFieldValue("preferredProgram", val)
                          }
                          error={
                            touched.preferredProgram
                              ? errors.preferredProgram
                              : ""
                          }
                        />
                      </View>
                    )}
                  </View>

                  {/* CUSTOMER TYPE */}
                  <View className=" flex-1 " style={{ marginVertical: 15 }}>
                    <FormRadioGroup
                      direction="row"
                      // label= "Search Existing Customers"
                      selectedValue={values.customerType}
                      options={[
                        {
                          label:
                            type === "sales"
                              ? "Search Existing Customers"
                              : "Search Existing Seller",
                          value: "existing",
                        },
                        {
                          label:
                            type === "sales"
                              ? "Create New Customer with details"
                              : "Create New Seller with details",
                          value: "notExisting",
                        },
                      ]}
                      onValueChange={(v) => {
                        setFieldValue("customerType", v);
                        clearCustomerFields(setFieldValue);
                        setAddressType("");
                        setSelectedCustomer(null);
                        clear();
                      }}
                    />
                  </View>

                  {/*  GST SEARCH */}
                  <AutocompleteInput
                    placeholder={
                      values.customerType === "notExisting"
                        ? "Search GSTIN / B2B ID"
                        : "Search GSTIN / Business Name / B2B ID"
                    }
                    value={gstinSearch}
                    data={searchList}
                    onChangeText={(t) => {
                      setInvoiceGstinSearch(t);
                      searchCustomerHandler(t, values.customerType, values);
                    }}
                    onSelect={(item) => handleCustomerSelect(item, values)}
                  />

                  {/*  INFO TEXT */}
                  {(searchMessage || errorMessage) && (
                    <View className="self-start bg-green-50 px-3 py-1.5 rounded-xl mt-1">
                      <Text
                        className={`${errorMessage ? "text-red-600 text-[11px]" : "text-green-600 text-[11px]"} `}
                      >
                        {searchMessage || errorMessage}
                      </Text>
                    </View>
                  )}

                  {/* View Existing Customer */}

                  <View className={showExistingCustomer ? "block" : "hidden"}>
                    {values.customerType === "existing" && selectedCustomer && (
                      <CustomerInfoCard
                        customer={selectedCustomer}
                        clickOnEdit={() => {
                          setAddressEdit(true);
                        }}
                      />
                    )}

                    <View className="flex-1 mb-3 mt-2">
                      <SingleSearchSelectInput
                        disabled={
                          addressType === "notSelected" || addressType === ""
                        }
                        label="Selected Customer Address"
                        value={values.customerAddress}
                        options={customerAddressData}
                        placeholder="Selected Customer Address"
                        onChange={(v) => {
                          setFieldValue("customerAddress", v);
                        }}
                        error={
                          touched.customerAddress
                            ? errors.customerAddress
                            : undefined
                        }
                      />
                    </View>
                    {/* Address */}
                    <View className=" flex-1 mt-4 ">
                      <FormRadioGroup
                        direction="row"
                        // label= "Search Existing Customers"
                        selectedValue={values.addressType}
                        options={[
                          {
                            label: "Update Selected Address",
                            value: "selected",
                          },
                          {
                            label: "Add New Address",
                            value: "notSelected",
                          },
                        ]}
                        onValueChange={(v) => {
                          setFieldValue("addressType", v);
                          setAddressType(v);
                          clearAddressData(setFieldValue);
                        }}
                      />
                    </View>
                  </View>

                  {/*  CUSTOMER DETAILS */}
                  <View
                    className={`${selectedCustomer ? "block mt-4  gap-3" : " hidden"}`}
                  >
                    <View
                      className={`gap-3 ${isMobile ? "" : "flex-row"} ${values.customerType === "notExisting" || isAddressEdit ? " " : " hidden"}`}
                    >
                      <View className="flex-1">
                        <FormTextInput
                          disabled={true}
                          label={`${type === "sales" ? "Customer Name" : "Seller Name"}`}
                          placeholder="Enter Customer Name"
                          value={values.customerName}
                          error={
                            touched.customerName
                              ? errors.customerName
                              : undefined
                          }
                        />
                      </View>
                      <View className="flex-1">
                        <FormTextInput
                          disabled={true}
                          label="GSTIN"
                          placeholder="Enter GSTIN"
                          value={values.customerGSTIN}
                        />
                      </View>
                      <View className="flex-1">
                        <FormTextInput
                          disabled={true}
                          label="Bharat Connect B2B ID"
                          placeholder="Enter B2B ID"
                          value={values.b2bID}
                        />
                      </View>
                    </View>

                    <View
                      className={shouldHideAddressSection() ? "hidden" : ""}
                    >
                      <FormTextInput
                        label="Address"
                        placeholder="Enter Address"
                        value={values.address}
                        onChangeText={(v) => setFieldValue("address", v)}
                        error={touched.address ? errors.address : undefined}
                      />
                    </View>

                    <View className={`gap-3 ${isMobile ? "" : "flex-row"}`}>
                      <View
                        className={`${shouldHideAddressSection() ? "hidden" : ""} flex-1`}
                      >
                        <FormTextInput
                          label="Area / Sector"
                          placeholder="Enter Landmark"
                          value={values.landmark}
                          onChangeText={(v) => setFieldValue("landmark", v)}
                          error={touched.landmark ? errors.landmark : ""}
                        />
                      </View>
                      <View
                        className={`${values.customerType === "notExisting" || isAddressEdit ? "  flex-1" : " hidden"}`}
                      >
                        <FormTextInput
                          keyboardType="numeric"
                          inputType="numeric"
                          maxLength={10}
                          label="Contact Number"
                          placeholder="Enter Contact Number"
                          value={values.phoneNumber}
                          onChangeText={(v) => setFieldValue("phoneNumber", v)}
                          error={touched.phoneNumber ? errors.phoneNumber : ""}
                        />
                      </View>
                      <View
                        className={`${values.customerType === "notExisting" || isAddressEdit ? "  flex-1" : " hidden"}`}
                      >
                        <FormTextInput
                          label="Email"
                          placeholder="Enter Email"
                          value={values.email}
                          onChangeText={(v) => setFieldValue("email", v)}
                          error={touched.email ? errors.email : ""}
                        />
                      </View>
                    </View>

                    <View
                      className={`${shouldHideAddressSection() ? "hidden" : ""} gap-3 ${
                        isMobile ? "flex-col" : "flex-row"
                      }`}
                    >
                      <View className=" flex-1">
                        <SingleSearchSelectInput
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
                      <View className=" flex-1">
                        <SingleSearchSelectInput
                          label="City"
                          value={values.city}
                          options={cityOptions}
                          placeholder="Select your District / City"
                          onChange={(v) => setFieldValue("city", v)}
                          error={touched.city ? errors.city : ""}
                        />
                      </View>
                      <View className=" flex-1">
                        <FormTextInput
                          label="Pin code"
                          placeholder="Enter Pin code"
                          value={values.pinCode}
                          onChangeText={(v) => setFieldValue("pinCode", v)}
                          maxLength={6}
                          keyboardType="numeric"
                          inputType="numeric"
                          error={touched.pinCode ? errors.pinCode : ""}
                        />
                        <View />
                      </View>
                    </View>
                  </View>
                  {/*  STATUS BADGE IF ERROR FROM API OR CUSTOMER ALREADY EXISTS */}
                  {apiErrorMessage && typeof apiErrorMessage === "string" && (
                    <StatusBadge
                      message={apiErrorMessage}
                      type="error"
                      onClose={() => setApiErrorMessage?.("")}
                    />
                  )}
                </>
              )}
            />
          );
        }}
      </Formik>
      {/* <View className="flex-row gap-3 justify-center :md:justify-end  mb-7 md:mb-0 mt-0 md:mt-6"> */}
      <View
        className={`flex-row gap-3 justify-center mb-7 ${
          isMobile ? "" : "justify-end mb-0 mt-6"
        }`}
      >
        <IconTextButton
          title="Proceed"
          loading={loading}
          onPress={() => formikRef.current?.handleSubmit()}
        />

        <IconTextButton title="Cancel" bgColor="bg-red-400" onPress={onClose} />
      </View>
    </>
  );
};

export default InvoiceStepOneForm;
