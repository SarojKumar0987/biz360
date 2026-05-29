import { useAppAlert } from "@/app/context/AlertContext";
import { acceptBid, negotiateBid, rejectBid } from "@/store/slices/bidSlice";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import {
  getInvoiceLifeCycle,
  publishInvoiceDraft,
  publishInvoiceToDraft,
  saveInvoiceToDraft,
} from "@/store/slices/createInvoiceSlice";
import {
  clearInvoiceDraft,
  getInvoiceDraft,
  getPurchaseInvoiceDraft,
  getPurchaseOrderById,
  getQuotationInvoiceDraftById,
} from "@/store/slices/getInvoiceDraftSlice";
import { getInvoicePreferenceSingle } from "@/store/slices/getInvoicePrefrenceSingleSlice";
import { getMasterHsnSac } from "@/store/slices/masterHsnSacSlice";
import { updateManualPurchaseInvoice } from "@/store/slices/purchaseInvoiceSlice";
import { getPurchaseOrderLifecycle } from "@/store/slices/purchaseOrderSlice";
import {
  getQuotationLifecycle,
  getQuotationPaymentTerms,
  publishQuotation,
  revertToQuotationDraft,
  saveQuotationDraft,
} from "@/store/slices/quotationSlice";
import { formatDateOnly } from "@/utility/commonMethod";
import { businessProfileData, getbusinessId } from "@/utility/siteConfig";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useBidsRequest } from "../../bids/services/useBidsRequest";
import { useQuotationInvoice } from "../../quotation/component/useQuotationInvoice";
import {
  buildPaymentTerm,
  buildQuotationPayload,
} from "../../quotation/services/quotationPayload";
import { useSalesInvoices } from "../../sales-invoices/salesInvoicesServices/useSalesInvoices";
import { handleGetItemsService } from "./invoiceItemService";
import { calculateInvoiceSummary } from "./invoiceSummary";

export const useCreateInvoice = () => {
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const { showAlert } = useAppAlert();

  const params = useLocalSearchParams();
  const {
    handleTableAction,
    modalType,
    setModalType,
    setTableRowData,
    tableRowData,
    handleSubmitRequest,
    apiErrorMessage,
    setApiErrorMessage,
    isLoading,
  } = useSalesInvoices();
  const { handleQuotationTableAction } = useQuotationInvoice();
  const { bidsTableAction } = useBidsRequest();

  const id = params.id as any;
  const invoice_id = params.invoice_id as any;
  const type = params.type as
    | "sales"
    | "purchase"
    | "quotation"
    | "bids"
    | "purchase-order"
    | "pre-order"
    | undefined;
  const isEdit = params.isEdit === "true";

  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const [invoiceData, setInvoiceData] = useState<any[]>([]);
  const [invoiceLifeCycleData, setInvoiceLifeCycleData] = useState<any[]>([]);
  const [isEditState, setIsEditState] = useState(false);
  const [refetchDraft, refetchDraftData] = useState(false);
  const [selectedAction, setSelectedAction] = useState("");
  const [businessId, setBusinessId] = useState<string>("");
  const [logisticsDetailsData, setLogisticsDetailsData] = useState<any>(null);

  const [open, setOpen] = useState(false);

  const [createLoading, setCreateLoading] = useState(false);
  // const [createApiErrorMessage, setCreateApiErrorMessage] = useState("");
  const [paymentTerms, setPaymentTerms] = useState<any>([]);

  const { invoice: draftData, loading: draftLoading } = useSelector(
    (state: any) => state.getInvoiceDraft,
  );
  const { data: invoicePreferenceData } = useSelector(
    (state: any) => state.getInvoicePreferanceSingle,
  );

  useEffect(() => {
    const loadDraft = async () => {
      if (!id) return;
      const businessId = (await getbusinessId()) || "";
      setBusinessId(businessId);
      setInvoiceId(id);
      setIsEditState(isEdit);

      if (type === "purchase") {
        dispatch(getPurchaseInvoiceDraft(id));
        getInvoicesLogisticsData(invoice_id);
      } else if (type === "quotation" || type === "bids") {
        dispatch(getQuotationInvoiceDraftById(id));
      } else if (type === "purchase-order" || type === "pre-order") {
        dispatch(getPurchaseOrderById(id));
      } else if (type === "sales") {
        dispatch(getInvoiceDraft({ businessId, invoiceId: id }));
        getInvoicesLogisticsData(id);
      }
      dispatch(getMasterHsnSac());
      getInvoiceLifeCycleData(id);
    };

    loadDraft();

    return () => {
      dispatch(clearInvoiceDraft());
    };
  }, [dispatch, id, type, refetchDraft]);

  useEffect(() => {
    const currentDraft = draftData;

    if (!currentDraft) return;

    if (
      currentDraft.current_status === "DRAFT" ||
      currentDraft.current_status === "RETURNED"
    ) {
      if (id) {
        handleGetItems(id);
      }

      getbusinessId().then((businessId) => {
        if (businessId) {
          dispatch(getInvoicePreferenceSingle(businessId));
        }
      });
    } else {
      setInvoiceData(draftData.items);
    }
  }, [draftData]);

  // quotatioon payment terms
  useEffect(() => {
    const fetchQuotationPaymentTerms = async () => {
      const businessId = await getbusinessId();
      if (businessId) {
        const res: any = await dispatch(getQuotationPaymentTerms());
        if (res?.meta?.requestStatus === "fulfilled") {
          setPaymentTerms(res?.payload?.data || []);
        }
      }
    };
    fetchQuotationPaymentTerms();
  }, [dispatch]);

  const fetchBusinesData = async () => {
    const businessData = await businessProfileData();
    if (businessData) {
      return JSON.parse(businessData);
    }
  };

  const handleGetItems = (id: string) => {
    handleGetItemsService(
      type,
      dispatch,
      id,
      setCreateLoading,
      setInvoiceData,
      setApiErrorMessage,
    );
  };

  const buildInvoicePayload = () => {
    const summary = calculateInvoiceSummary(invoiceData);
    // const { grandTotal } = calculateRoundOff(summary.total);
    // const { grandTotal } = summary.total;
    const {
      created_at,
      updated_at,
      business_logo_url,
      signatory_sign_url,
      invoice_number,
      ...restInvoicePreferenceData
    } = invoicePreferenceData;

    return {
      invoice_id: draftData?.invoice_id,
      customer_id: draftData?.customer_id,
      program_id: draftData?.program_id,
      invoice_date: draftData?.invoice_date,
      due_date: draftData?.due_date,
      credit_period_days: draftData?.credit_period_days,
      invoice_number: draftData?.invoice_number,

      // preference data
      ...restInvoicePreferenceData,

      //  update fields
      business_logo: invoicePreferenceData.business_logo_url,
      signatory_sign: invoicePreferenceData.signatory_sign_url,
      bank_details: invoicePreferenceData.bank_details
        ? typeof invoicePreferenceData.bank_details === "string"
          ? JSON.parse(invoicePreferenceData.bank_details)
          : invoicePreferenceData.bank_details
        : null,

      items: invoiceData,
      subtotal: summary.subtotal,
      tax_amount: summary.tax,
      total_amount: summary.total,
      total_discount: Number(summary.discount.toFixed(2)),
    };
  };

  const buildpurchaseInvoicePayload = (status: string) => {
    const summary = calculateInvoiceSummary(invoiceData);
    // const { grandTotal } = calculateRoundOff(summary?.total);
    // const { grandTotal } = summary.total;

    return {
      purchase_invoice_id: draftData?.purchase_invoice_id,
      purchase_invoice_number: draftData?.purchase_invoice_number,
      invoice_date: draftData?.invoice_date,
      due_date: draftData?.due_date,
      seller_info: draftData?.seller_info,
      subtotal: summary?.subtotal,
      tax_amount: summary?.tax,
      total_amount: summary.total,
      total_discount: Number(summary.discount.toFixed(2)),

      paid_amount: summary.total,
      payment_status: "UNPAID",
      current_status:
        status === "SAVEDTODRAFT"
          ? "DRAFT"
          : status === "DRAFT"
            ? "RECEIVED"
            : status === "RECEIVED"
              ? "DRAFT"
              : status,
      internal_note: "",
    };
  };

  console.log("draftData: ", draftData);

  const quotationInvoiceDraftPayload = async (values: any) => {
    const businessId = await getbusinessId();
    const summary = calculateInvoiceSummary(invoiceData);

    const isDraft = selectedAction === "savedToDraft";
    const isPublish = selectedAction === "verifyAndPublish";

    const basePayload = buildQuotationPayload({
      businessId,
      draftData,
      invoicePreferenceData,
      invoiceData,
      summary,
    });
    const paymentTerm = buildPaymentTerm({
      values,
      formatDateOnly,
    });

    // Common Meta
    const metaData = {
      invoice_notes: invoicePreferenceData?.invoice_notes || null,
      terms_conditions: invoicePreferenceData?.terms_conditions || null,
    };

    //  Payment Term Config
    const paymentTermConfig = isDraft
      ? {
          ...paymentTerm,
          ...(values?.payment_term_type === "EXISTING" && {
            payment_term_id: values?.payment_term_details?.payment_term_id,
          }),
          reference_id: id || null,
          reference_type: "QUOTATION",
          term_sequence: 1,
        }
      : paymentTerm;

    return {
      ...basePayload,

      ...(isPublish && { current_status: "publish" }),

      quotation_date: formatDateOnly(
        isDraft ? draftData?.quotation_date : draftData?.invoice_date,
      ),
      valid_until: formatDateOnly(
        isDraft ? draftData?.valid_until : draftData?.due_date,
      ),

      ...(isPublish && {
        buyer_info: {
          name: draftData?.buyer_info?.customer_name,
          gst: draftData?.buyer_info?.gstin,
          address: draftData?.buyer_info?.address,
        },
      }),

      quotation_meta_data: metaData,

      payment_term: paymentTermConfig,

      payment_term_id:
        values?.payment_term_type === "EXISTING"
          ? isDraft
            ? values?.payment_term_details?.payment_term_id
            : values?.payment_terms
          : null,
    };
  };

  const validateBeforePublish = (status: string) => {
    if (invoiceData.length === 0) {
      showAlert({
        type: "error",
        message:
          "Please add at least one item before publishing the invoice draft",
      });
      return false;
    }

    if (!draftData) {
      showAlert({
        type: "error",
        message: "Invoice draft data is missing",
      });
      return false;
    }

    if (status === "DRAFT") {
      if (!invoicePreferenceData) {
        showAlert({
          type: "error",
          message: "Invoice preference data is missing",
        });
        return false;
      }
    }

    if (!invoiceId) {
      showAlert({
        type: "error",
        message: "Invoice ID is missing",
      });
      return false;
    }

    return true;
  };

  const publishDraft = async (status: string) => {
    if (!validateBeforePublish(status)) return;

    setCreateLoading(true);
    try {
      let res: any;
      let payload: any;
      if (type === "purchase") {
        payload = buildpurchaseInvoicePayload(status);
        res = await dispatch(updateManualPurchaseInvoice({ id, payload }));
      } else {
        if (status === "DRAFT" || status === "RETURNED") {
          payload = buildInvoicePayload();
          res = await dispatch(
            publishInvoiceDraft({
              invoiceId: invoiceId || "",
              payload,
              businessId,
            }),
          );
        } else if (status === "PUBLISHED") {
          res = await dispatch(
            publishInvoiceToDraft({ invoiceId: invoiceId || "", businessId }),
          );
        } else if (status === "SAVEDTODRAFT") {
          payload = buildInvoicePayload();
          res = await dispatch(
            saveInvoiceToDraft({
              invoiceId: invoiceId || "",
              payload,
              businessId,
            }),
          );
        }
      }

      if (res && res.meta && res.meta.requestStatus === "fulfilled") {
        if (res?.payload.status) {
          showAlert({
            type: "success",
            message:
              res?.payload.message || "Invoice draft published successfully",
          });
          if (type === "purchase") {
            router.replace("/dashboard/purchase-invoice");
          } else {
            router.replace("/dashboard/sales-invoices");
          }
        } else {
          showAlert({
            type: "error",
            message: res?.payload.message || "Failed to publish invoice draft",
          });
        }
      } else {
        showAlert({
          type: "error",
          message: res?.payload.message || "Failed to publish invoice draft",
        });
      }
      console.error("Error publishing invoice draft:", res);
    } catch (err) {
      console.error("Error publishing invoice draft:", err);
      showAlert({
        type: "error",
        message: "Failed to publish invoice draft",
      });
    } finally {
      setCreateLoading(false);
    }
  };

  const quotationPublishDraft = async (status: string, values?: any) => {
    let res: any;
    if (type === "quotation") {
      if (selectedAction === "savedToDraft" && status === "SAVEDTODRAFT") {
        const payload = await quotationInvoiceDraftPayload(values);

        res = await dispatch(
          saveQuotationDraft({
            quotationId: id as any,
            payload,
          }),
        );
      } else if (
        (status === "DRAFT" || status === "NEGOTIATION") &&
        selectedAction === "verifyAndPublish"
      ) {
        const payload = await quotationInvoiceDraftPayload(values);

        res = await dispatch(
          publishQuotation({
            quotationId: id as any,
            payload,
          }),
        );
      } else if (status === "PUBLISHED" && selectedAction === "revertToDraft") {
        res = await dispatch(
          revertToQuotationDraft({ quotationId: id as string }),
        );
      }
    }
    dispatch(getQuotationInvoiceDraftById(id as any));
    getInvoiceLifeCycleData(id as string);
    if (res?.meta?.requestStatus === "fulfilled") {
      if (res?.payload?.success) {
        showAlert({
          type: "success",
          message:
            res?.payload?.message || "Quotation draft published successfully",
        });
      }
    } else {
      showAlert({
        type: "error",
        message: res?.payload?.message || "Failed to publish invoice draft",
      });
    }
  };

  // bids request submit
  const getNegotiatePayload = (
    id: string,
    businessId: string,
    items: any[],
    remarks: string,
  ) => ({
    quotation_id: id,
    buyer_business_id: businessId,
    action: "NEGOTIATE",
    remarks,
    update_requested_items: items.map((item: any) => ({
      quotation_linked_item_id: item.quotation_item_id,
      quantity: item.quantity,
      unit_price: item.unit_price,
    })),
  });

  const getCommonPayload = (
    id: string,
    businessId: string,
    remarks: string,
  ) => ({
    quotation_id: id,
    buyer_business_id: businessId,
    remarks,
  });

  const bidsRequestSubmit = async (
    type: string,
    selectedAction: string,
    bidRemarks: string,
  ) => {
    const businessId = (await getbusinessId()) as any;
    const items = draftData?.items || [];
    const trimmedRemarks = bidRemarks?.trim();

    if (!trimmedRemarks) {
      showAlert({
        type: "error",
        message: "Please enter remarks to proceed",
      });
      return;
    }
    let res: any;
    const actionMap: any = {
      negotiate: () =>
        dispatch(
          negotiateBid(getNegotiatePayload(id, businessId, items, bidRemarks)),
        ),
      accept: () =>
        dispatch(acceptBid(getCommonPayload(id, businessId, bidRemarks))),
      reject: () =>
        dispatch(rejectBid(getCommonPayload(id, businessId, bidRemarks))),
    };

    try {
      if (!actionMap[selectedAction]) throw new Error("Invalid action");

      const res: any = await actionMap[selectedAction]().unwrap();

      showAlert({
        type: "success",
        message: res?.message || `${selectedAction} successful`,
      });
    } catch (error: any) {
      showAlert({
        type: "error",
        message: error?.message || "Something went wrong",
      });
    }
  };

  const getInvoiceLifeCycleData = async (id: string) => {
    setCreateLoading(true);
    try {
      let res: any;
      if (type === "quotation" || type === "bids") {
        res = await dispatch(getQuotationLifecycle(id));
      } else if (type === "purchase-order" || type === "pre-order") {
        res = await dispatch(getPurchaseOrderLifecycle(id));
      } else {
        res = await dispatch(getInvoiceLifeCycle({ invoiceId: id, type }));
      }

      if (res && res.meta && res.meta.requestStatus === "fulfilled") {
        if (res?.payload.status) {
          setInvoiceLifeCycleData(res.payload.data.lifecycle);
        } else {
          showAlert({
            type: "error",
            message: res?.payload.message || "Failed to get Invoice Life Cycle",
          });
        }
      } else {
        showAlert({
          type: "error",
          message: res?.payload.message || "Failed to get Invoice Life Cycle",
        });
      }
    } catch (err) {
      console.error("Error publishing invoice draft:", err);
      showAlert({
        type: "error",
        message: "Failed to get Invoice Life Cycle",
      });
    } finally {
      setCreateLoading(false);
    }
  };

  const getInvoicesLogisticsData = async (id: string) => {
    if (type === "quotation" || type === "bids" || type === "purchase-order")
      return;
    setCreateLoading(true);
    try {
      let endpoint = `/user/invoice/logistics-details/${id}`;
      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: endpoint,
        }),
      );

      if (res && res.meta && res.meta.requestStatus === "fulfilled") {
        if (res?.payload.status) {
          setLogisticsDetailsData(res.payload.data.logistics);
        } else {
          setLogisticsDetailsData(null);
          showAlert({
            type: "error",
            message: res?.payload.message || "Failed to get logistics data",
          });
        }
      } else {
        setLogisticsDetailsData(null);
        showAlert({
          type: "error",
          message: res?.payload.message || "Failed to get logistics data",
        });
      }
    } catch (err) {
      showAlert({
        type: "error",
        message: "Failed to get logistics data",
      });
    } finally {
      setCreateLoading(false);
    }
  };

  const handleClickLogistics = (val: string) => {
    if (val === "AddAndUpdate") {
      setTableRowData(draftData);
      setModalType("LOGISTICS_UPDATE");
      return;
    }
  };

  const handleEditPreference = () => {
    router.replace("/dashboard/invoice-preference");
  };

  const handleEditBuyerInfo = () => {
    if (!invoicePreferenceData) return;
    setOpen(true);
  };

  return {
    type,
    invoiceId,
    draftData,
    quotationPublishDraft,
    bidsRequestSubmit,
    invoicePreferenceData,
    invoiceData,
    invoiceLifeCycleData,
    isLoading: isLoading || createLoading,
    isEditState,
    open,
    paymentTerms,

    refetchDraftData,
    setOpen,
    setCreateLoading,
    handleGetItems,
    publishDraft,
    handleEditPreference,
    handleEditBuyerInfo,
    setSelectedAction,
    draftLoading,
    selectedAction,
    handleTableAction,
    handleQuotationTableAction,
    bidsTableAction,
    modalType,
    setModalType,
    tableRowData,
    handleSubmitRequest,
    apiErrorMessage: apiErrorMessage,
    setApiErrorMessage,
    router,
    handleClickLogistics,
    logisticsDetailsData,
  };
};
