import { useAppAlert } from "@/app/context/AlertContext";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { deleteInvoice } from "@/store/slices/createInvoiceSlice";
import {
  clearSalesInvoices,
  getAllSalesInvoice,
} from "@/store/slices/getAllSalesInvoiceSlice";
import { getInvoiceDraft } from "@/store/slices/getInvoiceDraftSlice";
import { getInvoicePreference } from "@/store/slices/getInvoicePreferanceSlice";
import { sendInvoiceNotification } from "@/store/slices/notificationSlice";
import { getbusinessId } from "@/utility/siteConfig";
import { useRouter } from "expo-router";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import * as Yup from "yup";
import { generateInvoicePdf } from "./generateInvoicePdf";

export const useSalesInvoices = () => {
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();

  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [refreshKey, setRefreshKey] = React.useState(0);

  const [isLoading, setIsLoading] = React.useState(false);
  const [modalType, setModalType] = React.useState<
    | null
    | "CREATE_INVOICE"
    | "RECORD_PAYMENT"
    | "REQUEST_FINANCING"
    | "REQUEST_CANCEL"
    | "MANUAL_PAYMENT_DETAILS"
    | "MARK_INVOICE_FINANCE"
    | "REQUEST_PAYMENT"
    | "LOGISTICS_UPDATE"
  >(null);
  const [apiErrorMessage, setApiErrorMessage] = React.useState("");
  const [businessId, setBusinssId] = React.useState<string>("");
  const [showMore, setShowMore] = React.useState(false);
  const [invoicePreferenceData, setInvoicePreferenceData] =
    React.useState<any>();
  const [filters, setFilters] = React.useState<Record<string, any>>({});

  const [tableRowData, setTableRowData] = React.useState<Record<string, any>>(
    {},
  );

  const {
    invoices: invoiceData,
    pagination,
    loading,
  } = useSelector((state: any) => state.getAllSalesInvoice);

  const totalPages = pagination?.last_page || 1;

  React.useEffect(() => {
    const fetchSalesInvoices = async () => {
      const businessId = (await getbusinessId()) || "";
      setBusinssId(businessId);
      dispatch(
        getAllSalesInvoice({
          page: currentPage,
          per_page: pageSize,
          businessId: businessId,
          ...filters,
        }),
      );
      return () => {
        dispatch(clearSalesInvoices());
      };
    };
    fetchSalesInvoices();
  }, [dispatch, currentPage, pageSize, filters, refreshKey]);

  const handleNavigate = async (id?: any, isEdit?: boolean) => {
    if (id) {
      router.push(
        `/dashboard/add-item-invoice?id=${id}&type=sales&isEdit=${isEdit}` as any,
      );
    }
  };

  const handleTableAction = async (
    type: any,
    row: any,
    onSuccess?: () => void,
  ) => {
    switch (type) {
      case "view":
        handleNavigate(row.invoice_id, false);
        break;
      case "edit":
        handleNavigate(row.invoice_id, true);
        break;
      case "delete":
        showAlert({
          type: "warning",
          message: `Are you sure you want to delete - ${row.invoice_number}?`,
          onConfirm: () => {
            handelDeleteInvoice(row.invoice_id, onSuccess);
          },
          // handleDeleteItem(row.invoice_item_id.toString()
        });

        break;
      // case "cancel":
      //   handelOpenPopupForm("cancel", row);
      //   console.log("Sending cancel:", row.invoice_id);
      //   break;
      case "send":
        handelSendInvoice(row.invoice_id, onSuccess, "bizhub");

        // console.log("Sending invoice with ID:", row.invoice_id);
        break;
      case "sendToBhartConnect":
        handelSendInvoice(row.invoice_id, onSuccess, "bhartConnect");
        break;
      case "download":
        getInvoiceDataById(row.invoice_id);
        break;
      case "requestPayment":
        handelOpenPopupForm("requestPayment", row);
        break;

      case "inoviceFinance":
        handelOpenPopupForm("inoviceFinance", row);
        break;
      case "manualPayment":
        handelOpenPopupForm("manualPayment", row);
        break;
      case "viewReceipts":
        router.push("/dashboard/receipts" as any);
        break;
      // case "manualPaymentDetails":
      //   handelOpenPopupForm("manualPaymentDetails", row);
      //   break;

      case "requestFinancing":
        handelOpenPopupForm("requestFinancing", row);
        break;
      default:
        showAlert({
          type: "error",
          message: `${type} Is Pending`,
        });
    }
  };

  const handelDeleteInvoice = async (
    invoiceId: string,
    onSuccess?: () => void,
  ) => {
    try {
      setIsLoading(true);

      const res = await dispatch(deleteInvoice({ invoiceId, businessId }));

      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          showAlert({
            type: "success",
            message: res.payload?.message || "Invoice deleted successfully",
          });
          if (onSuccess) {
            onSuccess();
          } else {
            setRefreshKey((prev) => prev + 1);
          }
        } else {
          showAlert({
            type: "error",
            message: res.payload?.message || "Failed to delete invoice",
          });
        }
      } else {
        showAlert({
          type: "error",
          message: res.payload?.message || "Failed to delete invoice",
        });
      }
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err?.message || "Failed to delete invoice",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handelSendInvoice = async (
    invoiceId: string,
    onSuccess?: () => void,
    sendType?: string,
  ) => {
    try {
      setIsLoading(true);

      let res;
      let reqData = {
        invoice_id: invoiceId,
      };
      if (sendType === "bhartConnect") {
        res = await dispatch(
          callCommonApi({
            method: "POST",
            endpoint: `/user/bharat_connect/easebuzz_invoice/${businessId}`,
            payload: reqData,
          }),
        );
      } else if (sendType === "bizhub") {
        res = await dispatch(
          sendInvoiceNotification({
            invoice_id: invoiceId,
          }),
        );
      }

      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          showAlert({
            type: "success",
            message: res.payload?.message || "Invoice Send successfully",
          });
          if (onSuccess) {
            onSuccess();
          } else {
            setRefreshKey((prev) => prev + 1);
          }
        } else {
          showAlert({
            type: "error",
            message: res.payload?.message || "Failed to Send invoice",
          });
        }
      } else {
        showAlert({
          type: "error",
          message: res.payload?.message || "Failed to Send invoice",
        });
      }
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err?.message || "Failed to Send invoice",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handelOpenPopupForm = async (status: string, row: any) => {
    console.log("sssssssssssssssss", status);
    setTableRowData(row);
    setApiErrorMessage("");
    if (status === "manualPayment") {
      setModalType("RECORD_PAYMENT");
    } else if (status === "requestPayment") {
      setModalType("REQUEST_PAYMENT");
    }
    //  else if (status === "manualPaymentDetails") {
    //
    // }
    else if (status === "requestFinancing") {
      setModalType("REQUEST_FINANCING");
    } else if (status === "inoviceFinance") {
      setModalType("MARK_INVOICE_FINANCE");
    } else if (status === "cancel") {
      setModalType("REQUEST_CANCEL");
    }
  };
  const handleSubmitRequest = async (
    reqSting: string,
    values: any,
    resetForm?: any,
    onSuccess?: () => void,
  ) => {
    if (reqSting === "REQUEST_PAYMENT") {
      setModalType(null);
      if (values === "Payment_Link") {
        handelStatusChangeInvoice("paymentLink", tableRowData);
      } else {
        console.log("Opening manual payment details form for:", values);
        setModalType("MANUAL_PAYMENT_DETAILS");
      }
      return;
    }

    let reqPayload: any = {};
    let reqFormData = new FormData();
    let endpoint = "";
    setIsLoading(true);
    if (reqSting === "RECORD_PAYMENT") {
      // const paymentProof = await prepareFile(values.payment_proof);
      console.log(values.payment_proof);
      // reqPayload = {
      //   ...values,
      //   proof_type: "IMAGE",
      //   payee_type: "SELLER",
      //   payment_mode: "MANUAL",
      //   payment_status: "SUCCESS",
      //   proof_uploaded_by: "SELLER",
      // };
      reqFormData.append("business_id", tableRowData.business_id);
      reqFormData.append("invoice_id", tableRowData.invoice_id);
      reqFormData.append("amount", values.received_amount);
      reqFormData.append("payment_date", values.payment_date.toISOString());
      reqFormData.append("transaction_reference", values.transaction_reference);
      reqFormData.append("remarks", values.remarks);
      reqFormData.append("proof_type", values.proof_type);
      reqFormData.append("payment_proof", values.payment_proof);
      reqFormData.append("proof_uploaded_by", "SELLER");
      reqFormData.append("payee_type", "SELLER");
      reqFormData.append("payment_mode", "MANUAL");
      endpoint = `/user/payment/recordPayment`;
    } else if (reqSting === "REQUEST_FINANCING") {
      reqPayload = {
        // ...values,
        invoice_id: tableRowData.invoice_id,
        business_id: tableRowData.business_id,
        requested_amount: values.finance_amount,
        // request_status: "REQUESTED",
        tenure_days: values.financing_tenure,
      };
      endpoint = "/user/financing/internal_request";
    } else if (reqSting === "REQUEST_CANCEL") {
      reqPayload = {
        ...values,
        invoice_id: tableRowData.invoice_id,
        business_id: tableRowData.business_id,
        request_id: "",
        current_status: "CANCELLED",
      };
      endpoint = "/user/financing/cancel_request";
    } else if (reqSting === "MARK_INVOICE_FINANCE") {
      reqPayload = {
        ...values,
        invoice_id: tableRowData.invoice_id,
        business_id: tableRowData.business_id,
        financed_amount: values.finance_amount,
        tenure_days: values.financing_tenure,
        lender_bank_details: {
          custom_lender_name: values.lender_name,
          bank_name: values.collection_bank_name,
          ifsc: values.collection_ifsc,
          account_no: values.collection_bank_account,
          loan_reference_no: values.loan_reference_no,
        },
      };
      endpoint = "/user/financing/mark_external";
    } else if (reqSting === "MANUAL_PAYMENT_DETAILS") {
      reqPayload = {
        ...values,
        invoice_id: tableRowData.invoice_id,
        request_type: "manual",
        // due_amount: Number(values.total_amount) - Number(values.request_amount),
        bank_details: JSON.parse(tableRowData?.bank_details || "{}"),
      };

      endpoint = "/user/payment/mannual/create_request";
    } else if (reqSting === "LOGISTICS_UPDATE") {
      reqPayload = {
        ...values,
        dispatch_date: values.dispatch_date,
        expected_delivery_date: values.expected_delivery_date,
      };
      endpoint = "/user/invoice/add-logistics";
    }
    // .toISOString()

    try {
      // const res: any = await dispatch(
      //   invoiceAction({
      //     endpoint,
      //     payload: reqPayload,
      //   }),
      // );
      let res: any;
      if (reqSting === "RECORD_PAYMENT") {
        res = await dispatch(
          callCommonApi({
            method: "POST_FORMDATA",
            endpoint: endpoint,
            payload: reqFormData,
          }),
        );
      } else {
        res = await dispatch(
          callCommonApi({
            method: "POST",
            endpoint: endpoint,
            payload: reqPayload,
          }),
        );
      }
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          resetForm && resetForm();
          setModalType(null);
          showAlert({
            type: "success",
            message: res.payload?.message || "Request processed successfully",
          });
          if (onSuccess) {
            onSuccess();
          } else {
            setRefreshKey((prev) => prev + 1);
          }
          if (reqSting === "MANUAL_PAYMENT_DETAILS") {
            router.push("/dashboard/payments-request" as any);
          }
        } else {
          setApiErrorMessage(
            res.payload?.message || "Something went wrong. Please try again.",
          );
        }
      } else {
        setApiErrorMessage(
          res.payload?.message || "Something went wrong. Please try again.",
        );
      }
    } catch (err: any) {
      setApiErrorMessage(
        err?.message || "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handelStatusChangeInvoice = async (status: string, row: any) => {
    showAlert({
      type: "error",
      message: `${status} Pending`,
    });

    // try {
    //   setIsLoading(true);
    //   const payload = {
    //     invoice_id: row?.invoice_id,
    //     customer_id: row?.customer_id,
    //     program_id: row?.program_id,
    //     current_status: "CANCELLED",
    //     cancel_reason: "Cancel my invoice",
    //     cancelled_at: Date.now(),
    //   };

    //   const res = await dispatch(
    //     saveInvoiceToDraft({ invoiceId: row.invoice_id || "", payload }),
    //   );

    //   if (res.meta.requestStatus === "fulfilled") {
    //     if (res.payload?.status) {
    //       showAlert({
    //         type: "success",
    //         message: res.payload?.message || "Invoice Cancel successfully",
    //       });
    //       setRefreshKey((prev) => prev + 1);
    //     } else {
    //       showAlert({
    //         type: "error",
    //         message: res.payload?.message || "Failed to Cancel invoice",
    //       });
    //     }
    //   } else {
    //     showAlert({
    //       type: "error",
    //       message: res.payload?.message || "Failed to Cancel invoice",
    //     });
    //   }
    // } catch (err: any) {
    //   showAlert({
    //     type: "error",
    //     message: err?.message || "Failed to Cancel invoice",
    //   });
    // } finally {
    //   setIsLoading(false);
    // }
  };

  const getInvoiceDataById = async (invoiceId: string) => {
    try {
      setIsLoading(true);
        
      const res = await dispatch(getInvoiceDraft({ businessId, invoiceId }));
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          await generateInvoicePdf(res.payload?.data.invoice, showAlert);
        } else {
          showAlert({
            type: "error",
            message: res.payload?.message || "Failed to fetch invoice data",
          });
        }
      } else {
        showAlert({
          type: "error",
          message: res.payload?.message || "Failed to fetch invoice data",
        });
      }
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err?.message || "Failed to fetch invoice data",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewInvoice = async () => {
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
      // const response = await dispatch(getInvoicePreferenceSingle(businessId)).unwrap();
      const response = await dispatch(
        getInvoicePreference(businessId as any),
      ).unwrap();
      if (response.status) {
        if (
          response?.data.invoice_preferences &&
          response?.data.invoice_preferences.length > 0
        ) {
          setInvoicePreferenceData(response.data);
          setModalType("CREATE_INVOICE");
        } else {
          showAlert({
            type: "info",
            message: response.message + "\nPlease Add Preferance",
            onConfirm: () => {
              router.replace("/dashboard/invoice-preference");
            },
          });
        }
      } else {
        showAlert({
          type: "error",
          message: response?.payload || "Failed to invoice preference data",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const validationSchema = Yup.object().shape({
    invoiceDate: Yup.date().required("Invoice date is required"),
    dueDate: Yup.date().required("Due date is required"),
    invoiceNumber: Yup.string().required("Invoice number is required"),
    preferredProgram: Yup.string().required("Preferred program is required"),
    customerType: Yup.string().required(),
    customerName: Yup.string().required("Customer name is required"),
    phoneNumber: Yup.string()
      .matches(/^[0-9]{10}$/, "Enter valid 10 digit mobile number")
      .required("Contact number is required"),
    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required"),
  });

  return {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    isLoading: isLoading || loading, //  combined loading
    modalType,
    setModalType,
    setTableRowData,
    setApiErrorMessage,
    apiErrorMessage,
    showMore,
    setShowMore,
    invoicePreferenceData,
    invoiceData,
    tableRowData,
    totalPages,
    filters,
    setFilters,
    handleNewInvoice,
    handleTableAction,
    validationSchema,
    handleSubmitRequest,
  };
};
