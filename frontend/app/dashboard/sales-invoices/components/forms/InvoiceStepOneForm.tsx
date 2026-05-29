import { useAppAlert } from "@/app/context/AlertContext";
import AutocompleteInput, {
  AutocompleteOption,
} from "@/app/dashboard/components/AutocompleteInput";
import {
  mapExistingCustomer,
  mapNewCustomer,
} from "@/app/hooks/invoiceFormHelpers";
import bharatConnectLogo from "@/assets/images/bharat-connect/bharat-connect-logo.png";

import IconTextButton from "@/components/custom/IconTextButton";
import CustomDatePicker from "@/components/formsComponents/CustomDatePicker";
import FormRadioGroup from "@/components/formsComponents/FormRadioGroup";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import SingleSearchSelectInput from "@/components/formsComponents/SingleSearchSelectInput";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import { createInvoiceDraft } from "@/store/slices/createInvoiceSlice";
import { clearPrograms, getPrograms } from "@/store/slices/getProgramsSlice";
import {
  salesInvoiceAddressAdd,
  updateCustomerData,
} from "@/store/slices/salesInvoiceAddressAddSlice";

import ScreenLoader from "@/components/custom/ScreenLoader";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import {
  clearCustomerData,
  searchCustomer,
  searchExistingCustomer,
} from "@/store/slices/searchCustomerSlice";
import {
  calculateDueDate,
  getInvoiceNumberConfig,
} from "@/utility/commonMethod";
import { getbusinessId } from "@/utility/siteConfig";
import { validateGSTIN } from "@/utility/validateGSTIN";
import { City, State } from "country-state-city";
import { router } from "expo-router";
import { Formik } from "formik";
import React, { useMemo, useRef } from "react";
import { FlatList, Image, Text, useWindowDimensions, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import CustomerInfoCard from "../InvoiceAddressComponents/CustomerInfoCard";
import ModalHeader from "../modal/ModalHeader";
import DraftAutoFill from "./DraftAutoFill";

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
  latestInvoiceNo,
  invoiceCustomerId,
  invoiceDraftData,
}: {
  onSubmit: (v: any) => void;
  onClose: () => void;
  type?: "sales" | "purchase" | "quotation" | "purchase-order" | "bids" | "pre-order";
  validationSchema?: any;
  invPrefData?: any;
  invoiceCustomerId?: string | any;
  invoiceDraftData?: any;
  latestInvoiceNo?: any;
}) => {
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const formikValuesRef = useRef<any>({});
  const formikErrorsRef = useRef<any>({});
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const [gstinSearch, setInvoiceGstinSearch] = React.useState("");
  const [searchMessage, setSearchMessage] = React.useState("");
  const [isAddressEdit, setAddressEdit] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [apiErrorMessage, setApiErrorMessage] = React.useState("");
  const [customerSearchList, setCustomerSearchList] = React.useState<
    AutocompleteOption<any>[]
  >([]);
  const [selectedCustomer, setSelectedCustomer] = React.useState<any>(null);

  const [customerAddressData, setCustomerAddressData] = React.useState<any>([]);
  const [customerId, setCustomerId] = React.useState<string>("");

  const [addressType, setAddressType] = React.useState("");
  const { programs } = useSelector((state: any) => state.getPrograms);

  // const customerSearchList = useSelector(
  //   (state: any) => state.customerSearch.customerSearchList ?? [],
  // );

  React.useEffect(() => {
    if (!invoiceDraftData?.buyer_info) return;
    setCustomerId(invoiceDraftData.customer.customer_id);
    setSelectedCustomer(invoiceDraftData.buyer_info);
  }, [invoiceDraftData?.buyer_info]);

  const getFullAddress = (addr: any) => {
    if (!addr) return "";

    return [
      addr.address_line_1,
      addr.address_line_2,
      addr.address_line_3,
      addr.city,
      addr.state,
      addr.pincode,
    ]
      .filter(Boolean)
      .join(", ");
  };

  const invoiceConfig = getInvoiceNumberConfig({
    latestInvoiceNumber: latestInvoiceNo,
    incrementInvoice: invPrefData?.increment_invoice,
    invoicePrefix: invPrefData?.invoice_prefix,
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

  // Invoice Number Formatting
  const getFormattedInvoiceNumber = (prefData: any) => {
    if (!prefData) return "";
    const prefix = prefData?.invoice_prefix ?? "";
    const number = prefData?.invoice_number ?? "";

    if (!prefix && !number) return "";

    return `${prefix}/${number}`;
  };

  const computedInitialValues = React.useMemo(() => {
    if (invPrefData?.increment_invoice) {
      return {
        ...initialValues,
        invoiceNumber:
          type === "quotation" || type === "purchase-order"
            ? initialValues.invoiceNumber
            : getFormattedInvoiceNumber(invPrefData),
      };
    }

    return initialValues;
  }, [invPrefData, type]);

  const clearCustomerFields = (setFieldValue: any) => {
    setInvoiceGstinSearch("");

    // clear autocomplete result list (redux)
    dispatch(clearCustomerData());

    // clear form fields
    setFieldValue("gstinSearch", "");
    setFieldValue("customerName", "");
    setFieldValue("customerGSTIN", "");
    setFieldValue("b2bID", "");
    setFieldValue("address", "");
    setFieldValue("landmark", "");
    setFieldValue("pinCode", "");
    setFieldValue("city", "");
    setFieldValue("email", "");
    setFieldValue("phoneNumber", "");
    setFieldValue("state", "");
  };

  const handleCustomerSearch = (text: string) => {
    setInvoiceGstinSearch(text);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(async () => {
      if (!text || text.length < 3) {
        dispatch(clearCustomerData());
        setSearchMessage("");
        setErrorMessage("");
        return;
      }

      const customerType: any = formikValuesRef.current.customerType;

      const business_id = await getbusinessId();

      let payload: any = {};

      if (customerType === "existing") {
        // EXISTING → search only
        payload = {
          business_id,
          search: text,
        };
      } else {
        // NEW CUSTOMER → gstin / b2b_id
        const { valid, error } = validateGSTIN(text);

        setErrorMessage(error);

        if (!valid) return;

        payload = {
          business_id,
          ...(valid ? { gstin: text } : { b2b_id: text }),
        };
      }

      try {
        setIsLoading(true);

        const action =
          customerType === "existing"
            ? searchExistingCustomer(payload)
            : searchCustomer(payload);

        const result = await dispatch(action);

        if (result?.payload?.status) {
          const customers = result?.payload?.data?.customers || [];

          if (customers.length > 0) {
            const formatted = customers.map((item: any) => {
              const addr = item.addresses?.[0] || {};
              return {
                ...item,
                label: (
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    {item.bharat_connect_b2b_id && (
                      <Image
                        source={bharatConnectLogo}
                        style={{ width: 12, height: 12, marginRight: 4 }}
                        resizeMode="contain"
                      />
                    )}

                    <Text>
                      {item.customer_name} ({item.gstin})
                    </Text>
                  </View>
                ),
                value: item.gstin,

                address: [
                  addr.address_line_1,
                  addr.address_line_2,
                  addr.address_line_3,
                ]
                  .filter(Boolean)
                  .join(" "),

                city: addr.city || "",
                state: addr.state || "",
                pinCode: addr.pincode || "",
              };
            });

            setCustomerSearchList(formatted);
          } else {
            setCustomerSearchList([]);
          }

          setSearchMessage(result?.payload?.message || "Data fetched");
        } else {
          setCustomerSearchList([]);
          console.log("resyhhhhh: ", result);
          setErrorMessage(result?.payload || "Error fetching data");
        }
      } catch (error: any) {
        setCustomerSearchList([]);
        setErrorMessage("Something went wrong");
      } finally {
        setIsLoading(false);
      }
    }, 400);
  };

  // const handleCustomerSearch = (text: string) => {
  //   setInvoiceGstinSearch(text);

  //   if (debounceRef.current) {
  //     clearTimeout(debounceRef.current);
  //   }

  //   debounceRef.current = setTimeout(async () => {
  //     if (!text || text.length < 3) {
  //       dispatch(clearCustomerData());
  //       setSearchMessage("");
  //       setErrorMessage("");
  //       return;
  //     }

  //     const customerType: any = formikValuesRef.current.customerType;

  //     let keysToTry: string[] = [];

  //     // EXISTING customer → ONLY `search`
  //     if (customerType === "existing") {
  //       keysToTry = ["search"];
  //     } else {
  //       // NEW customer logic
  //       const { valid, error } = validateGSTIN(text);

  //       setErrorMessage(error);
  //       if (!valid) {
  //         return;
  //       }
  //       if (valid) {
  //         keysToTry = ["gstin"];
  //       } else {
  //         keysToTry = ["b2b_id"];
  //       }
  //     }
  //     // Sequential search with OR logic
  //     for (const key of keysToTry) {
  //       const payload = { [key]: text };
  //       setIsLoading(true);
  //       setCustomerSearchList([]);
  //       const action =
  //         customerType === "existing"
  //           ? searchExistingCustomer(payload)
  //           : searchCustomer(payload);

  //       const result = await dispatch(action);
  //       if (result?.payload?.status) {
  //         if (
  //           customerType === "notExisting" &&
  //           result?.payload?.data &&
  //           result.payload.data !== null
  //         ) {
  //           // const gstData = result.payload.data.gst;
  //           const gstData =
  //             result?.payload?.data?.business_profile ?? result?.payload?.data;

  //           const formattedItem = {
  //             ...gstData,

  //             label: `${gstData.legal_name} (${gstData.gstin})`,

  //             value: gstData.gstin,
  //           };

  //           setCustomerSearchList([formattedItem]);
  //         } else if (
  //           customerType !== "notExisting" &&
  //           result?.payload?.data?.customers?.length > 0
  //         ) {
  //           const customers = result.payload.data.customers;

  //           const formattedCustomers = customers.map((item: any) => ({
  //             ...item,

  //             label: `${item.customer_name} (${item.gstin})`,
  //             // label: (
  //             //   <View style={{ flexDirection: "row", alignItems: "center" }}>
  //             //     <Image
  //             //       source={bharatConnectLogo}
  //             //       style={{ width: 18, height: 18, marginRight: 6 }}
  //             //       resizeMode="contain"
  //             //     />
  //             //     <Text>
  //             //       {item.customer_name} ({item.gstin})
  //             //     </Text>
  //             //   </View>
  //             // ),

  //             value: item.gstin,
  //           }));

  //           setCustomerSearchList(formattedCustomers);
  //         } else {
  //           setCustomerSearchList([]);
  //         }
  //         setSearchMessage(
  //           result?.payload?.message || "Data fetched successfully.",
  //         );
  //       } else {
  //         setErrorMessage(result?.payload?.message || "Error fetching data.");
  //         setCustomerSearchList([]);
  //       }
  //       setIsLoading(false);
  //       if (result?.error?.message === "Rejected") {
  //         setErrorMessage(result?.payload || "Error fetching data.");
  //         setCustomerSearchList([]);
  //       }

  //       // STOP when data found
  //       // if (
  //       //   result?.payload?.data &&
  //       //   Array.isArray(result.payload.data) &&
  //       //   result.payload.data.length > 0
  //       // ) {
  //       //   break;
  //       // }
  //     }
  //   }, 400);
  // };

  const getCreditPeriod = (invoiceDate: Date, dueDate: Date) => {
    const invoice = new Date(invoiceDate);
    const due = new Date(dueDate);

    // remove time part
    invoice.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    const diffTime = due.getTime() - invoice.getTime();

    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
  };
  const handleBcInvitation = async (getInvoiceRes: any) => {
    showAlert({
      type: "bc-invitation",
      message: "Invite Your Counterparty to Bharat Connect",
      onConfirm: () =>
        addCounterParty(
          getInvoiceRes?.invoice_id,
          getInvoiceRes?.customer?.customer_id,
        ),
      onClose: () => {
        {
          router.push(
            `/dashboard/add-item-invoice?id=${getInvoiceRes?.invoice_id}&type=sales&isEdit=true` as any,
          );
        }
      },
    });
  };

  const addCounterParty = async (getInvoiceId: any, customer_id: any) => {
    setIsLoading(true);
    const business_id = await getbusinessId();
    try {
      let endpoint = `/user/bharat_connect/map_business/${business_id}`;

      let reqData = {
        customer_id: customer_id,
      };

      const res: any = await dispatch(
        callCommonApi({
          method: "POST",
          endpoint: endpoint,
          payload: reqData,
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          router.push(
            `/dashboard/add-item-invoice?id=${getInvoiceId}&type=sales&isEdit=true` as any,
          );
        } else {
          showAlert({
            type: "error",
            message:
              res.payload?.message || "Something went wrong. Please try again.",
          });
        }
      } else {
        showAlert({
          type: "error",
          message:
            res.payload?.message || "Something went wrong. Please try again.",
        });
      }
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateInvoice = async (values: InvoiceStepOneValues) => {
    const businessId = (await getbusinessId()) || "";
    let payload;
    if (invoiceDraftData == null) {
      payload = {
        business_id: businessId,
        preference_id: invPrefData?.invoice_preference_id || "",
        invoice_number: values.invoiceNumber,

        invoice_date: values.invoiceDate.toISOString(),
        due_date: (values.dueDate! as Date).toISOString(),

        credit_period: getCreditPeriod(
          new Date(values.invoiceDate),
          new Date(values.dueDate!),
        ),
        program_id: values.preferredProgram,
        customer_data: {
          customer_id: customerId || null,
          gstin: values.customerGSTIN,
          customer_name: values.customerName,
          email: values.email,
          phone: values.phoneNumber.toString(),
          b2b_id: values.b2bID,
        },
        address: {
          address_id: values.customerAddress || null,
          address_line_1: values.address?.split(",")[0],
          address_line_2: values.landmark,
          city: values.city,
          state: values.state,
          pincode: values.pinCode,
          country: "India",
        },
      };
    } else {
      payload = {
        business_id: businessId,
        customer_data: {
          customer_id: customerId || null,
          gstin: values.customerGSTIN,
          customer_name: values.customerName,
          email: values.email,
          phone: values.phoneNumber,
          b2b_id: values.b2bID,
        },
        address: {
          address_id: values.customerAddress || null,
          address_line_1: values.address,
          address_line_2: values.landmark,
          city: values.city,
          state: values.state,
          pincode: values.pinCode,
          country: "India",
        },
      };
    }

    try {
      let res: any;
      // setIsLoading(true);
      if (invoiceDraftData == null) {
        res = await dispatch(createInvoiceDraft(payload as any));
      } else {
        res = await dispatch(
          updateCustomerData({ customerId, payload, businessId }),
        );
      }
      // Error case
      // if (res?.meta?.requestStatus === "rejected") {
      //   // showAlert({
      //   //   type: "error",
      //   //   message: res?.payload?.message || "Failed to create invoice",
      //   // });
      //   setApiErrorMessage(res?.payload?.message || "Failed to create invoice");
      //   if (
      //     res?.payload?.message ===
      //       "Customer already exists. Please search from existing customer." &&
      //     res?.payload?.success === false
      //   ) {
      //     const customer_id = res?.payload?.data?.customer?.customer_id;
      //     if (customer_id) {
      //       setCustomerId(customer_id);
      //     }
      //   }
      //   values.customerType = "existing";
      //   if (res?.payload?.data && res.payload.data !== null) {
      //     const getCustomerData = res.payload.data.customer;
      //     values.customerAddress =
      //       getCustomerData.addresses?.[0]?.address_id || "";

      //     const addressData = getCustomerData.addresses.map((value: any) => ({
      //       label: `${value.address_line_1}, ${value.address_line_2}, ${value.city}, ${value.country}, ${value.pincode}`,
      //       value: value.address_id,
      //     }));

      //     // handleExistingCustomerSelect(getCustomerData);
      //     setSelectedCustomer(getCustomerData);
      //     setCustomerAddressData(addressData);
      //   }

      //   if (isAddressEdit) {
      //     router.push(
      //       `/dashboard/add-item-invoice?type=sales&isEdit=false` as any,
      //     );
      //   }
      // } else {
      if (res && res.meta && res.meta.requestStatus === "fulfilled") {
        if (res?.payload.status) {
          // await AsyncStorage.multiSet([
          //   ["invoiceId", res?.payload?.data?.invoice_id],
          // ]);
          if (invoiceDraftData == null) {
            onClose();

            showAlert({
              type: "Success",
              message: res?.payload?.message || "Invoice created successfully",
              onConfirm: async () => {
                let getInvoiceRes = res?.payload?.data;
                const customer = getInvoiceRes?.customer;
                if (
                  customer?.counterparty_flag === false &&
                  customer?.easebuuzz_id &&
                  customer?.bharat_connect_b2b_id
                ) {
                  handleBcInvitation(getInvoiceRes);
                } else {
                  router.push(
                    `/dashboard/add-item-invoice?id=${getInvoiceRes.invoice_id}&type=sales&isEdit=true` as any,
                  );
                }
              },
            });
          } else {
            onClose();
            showAlert({
              type: "Success",
              message: res?.payload?.message || "Customer Updated successfully",
              onConfirm: () => {
                onSubmit(false);
                // router.push(
                //   `/dashboard/add-item-invoice?id=${res?.payload?.data?.invoice_id}&type=sales&isEdit=true` as any,
                // );
              },
            });
          }
        } else {
          setApiErrorMessage(
            res?.payload?.message || "Failed to create invoice",
          );
        }
      } else {
        setApiErrorMessage(res?.payload?.message || "Failed to create invoice");
      }
    } catch (e) {
      if (invoiceDraftData == null) {
        setApiErrorMessage("Failed to create invoice");
      } else {
        setApiErrorMessage("Failed to upadte customer");
      }
      // showAlert({
      //   type: "error",
      //   message: "Unexpected error occurred",
      // });
      // onClose();
    } finally {
      setIsLoading(false);
    }
  };

  const addNewCustomerAddress = async (values: InvoiceStepOneValues) => {
    const businessId = (await getbusinessId()) || "";
    const reqData = {
      address_line_1: values.address,
      address_line_2: values.landmark,
      city: values.city,
      state: values.state,
      pincode: values.pinCode,
      country: "India",
      address_type: "both",
      customer_id: selectedCustomer.customer_id,
      business_id: businessId,
    };
    try {
      const response: any = await dispatch(
        salesInvoiceAddressAdd(reqData as any),
      );

      if (response?.payload?.status) {
        setApiErrorMessage(
          response?.payload?.message || "Address added successfully",
        );
        setSearchMessage("");
        setErrorMessage("");
        setAddressType("");
        setSelectedCustomer(null);
        setCustomerSearchList([]);
        setAddressEdit(false);
      } else {
        setApiErrorMessage(
          response?.payload?.message || "Failed to update address",
        );
      }
    } catch (error) {
      setApiErrorMessage("Failed to update address");
    }
  };

  return (
    <Formik
      initialValues={computedInitialValues}
      validationSchema={validationSchema}
      enableReinitialize
      onSubmit={(values) => {
        if (type === "quotation") {
          onSubmit(values);
        } else {
          if (selectedCustomer != null && addressType == "notSelected") {
            addNewCustomerAddress(values);
          } else {
            handleCreateInvoice(values);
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
          if (invoiceDraftData?.due_date) return;
          if (
            type !== "quotation" &&
            invPrefData?.calculate_due_date &&
            invPrefData?.credit_period &&
            values.invoiceDate
          ) {
            const calculatedDueDate = calculateDueDate(
              values.invoiceDate,
              invPrefData?.credit_period,
            );

            setFieldValue("dueDate", calculatedDueDate);
          }
        }, [
          values.invoiceDate,
          invPrefData,
          setFieldValue,
          invoiceDraftData?.due_date,
          type,
        ]);

        React.useEffect(() => {
          if (invoiceDraftData?.invoice_number) return;
          if (invoiceConfig?.invoiceNumber && type !== "quotation" && type !== "purchase-order") {
            setFieldValue("invoiceNumber", invoiceConfig.invoiceNumber);
          }
        }, [invPrefData]);

        React.useEffect(() => {
          if (!values.preferredProgram && programOptions.length > 0) {
            setFieldValue("preferredProgram", programOptions[0].value);
          }
        }, [programOptions]);
        const formatAddress = (addr: any = {}) =>
          [addr.address_line_1].filter(Boolean).join(", ");

        const handleCustomerSelectCleanup = () => {
          setInvoiceGstinSearch("");
          dispatch(clearCustomerData());
        };

        function clearAddressData() {
          values.address = "";
          values.state = "";
          values.pinCode = "";
          values.landmark = "";
        }

        return (
          <FlatList
            data={[1]}
            keyExtractor={() => "form"}
            keyboardShouldPersistTaps="always"
            removeClippedSubviews={false}
            renderItem={() => (
              // <ScrollView showsVerticalScrollIndicator={false}>
              <>
                <ScreenLoader visible={isLoading} text="Please wait..." />
                {invoiceDraftData && (
                  <DraftAutoFill invoiceDraftData={invoiceDraftData} />
                )}

                <ModalHeader
                  title={
                    type === "quotation"
                      ? "Create Quotation : Step 1"
                      : type === "purchase-order"
                        ? "Create Purchase Order : Step 1"
                        : "Create Invoice : Step 1"
                  }
                  onClose={() => onClose()}
                />
                {/* SubText */}
                <Text className="text-lg font-normal text-gray-700 mb-4 text-secondary">
                  Please add requisite customer details, veerify and click on
                  Proceed to next step
                </Text>
                {/*  TOP FIELDS */}
                <View className={`gap-3 ${isMobile ? "" : "flex-row"}`}>
                  {/* Invoice Date */}
                  <View className="flex-1">
                    <CustomDatePicker
                      label={
                        type === "quotation"
                          ? "Quotation date"
                          : type === "purchase-order"
                            ? "Order date"
                            : "Invoicing date"
                      }
                      value={values.invoiceDate}
                      onChange={(val) => setFieldValue("invoiceDate", val)}
                      disablePastDates={
                        invPrefData?.backdated_invoice === false
                      }
                      disableFutureDates={true}
                      error={touched.invoiceDate ? errors.invoiceDate : ""}
                    />
                  </View>
                  {type !== "purchase-order" && (
                    <View className="flex-1">
                      <CustomDatePicker
                        label={
                          type === "quotation" ? "Quotation validity" : "Due date"
                        }
                        value={values.dueDate}
                        onChange={(val) => {
                          console.log("Selected Invoice Date Raw:", val);
                          // console.log("As Date Object:", new Date(val));
                          setFieldValue("dueDate", val);
                        }}
                        disablePastDates={
                          type !== "quotation" &&
                          invPrefData?.backdated_invoice === false
                        }
                        error={touched.dueDate ? errors.dueDate : ""}
                      />
                    </View>
                  )}
                  {/* Invoice Number */}
                  <View className="flex-1">
                    <FormTextInput
                      disabled={
                        type !== "quotation" && type !== "purchase-order"
                        && invoiceConfig.isDisabled
                      }
                      label={
                        type === "quotation"
                          ? "Quotation Number"
                          : type === "purchase-order"
                            ? "Order Number"
                            : "Invoice Number"
                      }
                      placeholder={
                        type === "quotation"
                          ? "Enter Quotation Number"
                          : type === "purchase-order"
                            ? "Enter Purchase Order Number"
                            : "Enter Invoice Number"
                      }
                      value={values.invoiceNumber}
                      onChangeText={(v) => {
                        if (type === "quotation" || type === "purchase-order" || !invoiceConfig.isDisabled) {
                          setFieldValue("invoiceNumber", v);
                        }
                      }}
                      error={touched.invoiceNumber ? errors.invoiceNumber : ""}
                    />
                  </View>

                  {/* Preferred Program */}
                  {type !== "quotation" && type !== "purchase-order" && (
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
                {invoiceDraftData == null && (
                  <View className=" flex-1 " style={{ marginVertical: 15 }}>
                    <FormRadioGroup
                      direction="row"
                      // label= "Search Existing Customers"
                      selectedValue={values.customerType}
                      options={[
                        {
                          label: "Search Existing Customers",
                          value: "existing",
                        },
                        {
                          label: "Create New Customer with deatils",
                          value: "notExisting",
                        },
                      ]}
                      onValueChange={(v) => {
                        setFieldValue("customerType", v);
                        clearCustomerFields(setFieldValue);
                        setSearchMessage("");
                        setErrorMessage("");
                        setAddressType("");
                        setSelectedCustomer(null);
                        setCustomerSearchList([]);
                        setAddressEdit(false);
                      }}
                    />
                  </View>
                )}
                {/*  GST SEARCH */}
                {invoiceDraftData == null && (
                  <AutocompleteInput
                    placeholder={
                      values.customerType === "notExisting"
                        ? "Search GSTIN / B2B ID"
                        : "Search GSTIN / Business Name / B2B ID"
                    }
                    value={gstinSearch.toUpperCase()}
                    onChangeText={handleCustomerSearch}
                    data={customerSearchList}
                    onSelect={(item) => {
                      setAddressEdit(false);
                      setApiErrorMessage("");
                      setSelectedCustomer(null);
                      if (values.customerType === "notExisting") {
                        mapNewCustomer(item, values);
                        setSelectedCustomer(item);
                      } else {
                        values.customerAddress =
                          item.addresses?.[0]?.address_id || "";

                        const addressData = item.addresses.map(
                          (value: any) => ({
                            label: `${value.address_line_1}, ${value.address_line_2}, ${value.city}, ${value.country}, ${value.pincode}`,
                            value: value.address_id,
                          }),
                        );

                        mapExistingCustomer(item, values, type);
                        setCustomerId(item.customer_id || "");
                        setSelectedCustomer(item);
                        setCustomerAddressData(addressData);
                      }

                      handleCustomerSelectCleanup();
                    }}
                  />
                )}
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
                <View
                  className={`${values.customerType === "existing" && selectedCustomer && !isAddressEdit ? "block" : " hidden"}`}
                >
                  {values.customerType === "existing" && selectedCustomer && (
                    <CustomerInfoCard
                      customer={selectedCustomer}
                      clickOnEdit={() => {
                        setAddressEdit(true);
                      }}
                    />
                  )}
                  <View className="flex-row  items-center gap-2">
                    {/* Select Field */}
                    <View className="flex-1">
                      <SingleSearchSelectInput
                        disabled={addressType === "notSelected"}
                        label="Selected Customer Address"
                        value={values.customerAddress}
                        options={customerAddressData}
                        placeholder="Selected Customer Address"
                        onChange={(v) => {
                          const addr =
                            selectedCustomer.addresses?.find(
                              (value: any) => value.address_id === v,
                            ) || {};
                          // formatAddress(addr)
                          values.address = addr.address_line_1;
                          values.landmark = addr.address_line_2 || "";
                          values.city = addr.city || "";
                          values.state = addr.state || "";
                          values.pinCode = addr.pincode || "";
                          setFieldValue("customerAddress", v);
                        }}
                        error={
                          touched.customerAddress
                            ? errors.customerAddress
                            : undefined
                        }
                      />
                    </View>

                    {/* Button */}
                    <View className="">
                      <IconTextButton
                        title="Add Address"
                        iconName="add-outline"
                        bgColor="bg-purple-600"
                        onPress={() => {
                          if (addressType == "selected" || addressType == "") {
                            setFieldValue("addressType", "notSelected");
                            setAddressType("notSelected");
                            clearAddressData();
                          } else {
                            setFieldValue("addressType", "selected");
                            setAddressType("selected");
                            clearAddressData();
                          }
                        }}
                      />
                    </View>
                  </View>

                  {/* Address */}
                  <View className=" flex-1 mt-4 hidden ">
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
                        clearAddressData();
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
                        label="Customer Name"
                        placeholder="Enter Customer Name"
                        value={values.customerName}
                        error={
                          touched.customerName ? errors.customerName : undefined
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
                    className={`${!isAddressEdit &&
                      values.customerType === "existing" &&
                      (addressType === "selected" || addressType === "")
                      ? "hidden"
                      : ""
                      }`}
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
                      className={`${!isAddressEdit && values.customerType === "existing" && (addressType === "selected" || addressType === "") ? "  hidden" : ""} flex-1`}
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
                    className={`${!isAddressEdit && values.customerType === "existing" && (addressType === "selected" || addressType === "") ? "hidden" : ""} gap-3 ${isMobile ? "flex-col" : "flex-row"}`}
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
                {apiErrorMessage ? (
                  <View>
                    <StatusBadge
                      message={apiErrorMessage}
                      type="error"
                      onClose={() => setApiErrorMessage?.("")}
                    />
                  </View>
                ) : null}
                {/*  ACTION BUTTONS */}
                <View className=" flex-row gap-3 justify-center :md:justify-end  mb-7 md:mb-0 mt-0 md:mt-6">
                  <View className="">
                    <IconTextButton
                      disabled={selectedCustomer == null}
                      textColor="text-white"
                      title={
                        addressType == "notSelected"
                          ? "Add Address"
                          : invoiceDraftData
                            ? "Update"
                            : "Proceed"
                      }
                      // iconName={undefined}
                      onPress={handleSubmit}
                    />
                  </View>
                  <View className="">
                    <IconTextButton
                      bgColor="bg-red-400"
                      textColor="text-white"
                      title="Cancel"
                      // iconName={undefined}
                      onPress={() => onClose()}
                    />
                  </View>
                </View>
              </>
            )}
          />
        );
      }}
    </Formik>
  );
};

export default InvoiceStepOneForm;
