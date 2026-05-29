import { useAppAlert } from "@/app/context/AlertContext";
import ScreenLoader from "@/components/custom/ScreenLoader";
import { markNotificationRead } from "@/store/slices/notificationsSlice";
import { createManualPurchaseInvoice } from "@/store/slices/purchaseInvoiceSlice";
import { useLocalSearchParams } from "expo-router";
import { Formik } from "formik";
import React, { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useDispatch } from "react-redux";
import * as Yup from "yup";
import RemarksModal from "../bids/components/RemarksModal";
import { useBidActions } from "../bids/services/useBidActions";
import { buildPurchasePayload, validationSchema } from "../purchase-invoice";
import PurchaseInvoiceStepOneForm from "../purchase-invoice/InvoiceStepOneForm";
import RejectReasonModal from "../purchase-invoice/RejectReasonModal";
import PaymentTermsComponent from "../quotation/component/PaymentTerm";
import InvoiceCancelForm from "../sales-invoices/components/forms/InvoiceCancelForm";
import InvoiceLogisticsForm from "../sales-invoices/components/forms/InvoiceLogisticsForm";
import InvoiceRequestPayment from "../sales-invoices/components/forms/InvoiceRequestPayment";
import InvoiceStepOneForm from "../sales-invoices/components/forms/InvoiceStepOneForm";
import ManualPaymentDetailsForm from "../sales-invoices/components/forms/ManualPaymentDetailsForm";
import MarkInvoiceFinanceForm from "../sales-invoices/components/forms/MarkInvoiceFinanceForm";
import RecordManualPaymentForm from "../sales-invoices/components/forms/RecordManualPaymentForm";
import RequestFinancingForm from "../sales-invoices/components/forms/RequestFinancingForm";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import InfoCard from "./components/createInvoiceComponents/InfoCard";
import InfoInlineRow from "./components/createInvoiceComponents/InfoInlineRow";
import InvoiceInputeField from "./components/createInvoiceComponents/InvoiceInputeField";
import InvoiceLifeCycleTable from "./components/createInvoiceComponents/InvoiceLifeCycleTable";
import LogisticsDeliveryView from "./components/createInvoiceComponents/logisticsDeliveryView";
import NewFooterActions from "./components/createInvoiceComponents/NewFooterActions";
import { getSelectActionButton } from "./services/getSelectActionButton";
import { useCreateInvoice } from "./services/useCreateInvoice";
import { usePurchaseOrderAction } from "../purchase-order/services/usePurchaseOrderActions";
import { usePreOrderAction } from "../pre-orders/services/usePreOrderActions";

const quotationInitialValues = {
  payment_term_type: "EXISTING",
  payment_terms: "",
  payment_term_details: null,

  payment_type: "",
  payment_percentage: "",
  payment_amount: "",
  credit_days: "",
  due_date: "",
  remarks: "",
};

const quotationValidationSchema = Yup.object({
  payment_term_type: Yup.string().required(),

  // Dynamic validation
  payment_type: Yup.string().when("payment_term_type", {
    is: "NEW",
    then: (schema) => schema.required("Payment type required"),
  }),
  payment_percentage: Yup.number().when("payment_term_type", {
    is: "NEW",
    then: (schema) => schema.required("Percentage required"),
  }),
});

const CreateInvoiceScreen = () => {
  const {
    type,
    invoiceId,
    draftData,
    invoicePreferenceData,
    invoiceData,
    invoiceLifeCycleData,
    isLoading,
    isEditState,
    open,
    setOpen,
    paymentTerms,
    refetchDraftData,
    // setIsLoading,
    setCreateLoading,
    handleGetItems,
    publishDraft,
    quotationPublishDraft,
    // bidsRequestSubmit,
    handleEditPreference,
    handleEditBuyerInfo,
    setSelectedAction,
    selectedAction,
    draftLoading,
    handleTableAction,
    handleQuotationTableAction,
    bidsTableAction,
    modalType,
    setModalType,
    tableRowData,
    handleSubmitRequest,
    apiErrorMessage,
    setApiErrorMessage,
    router,
    logisticsDetailsData,
    handleClickLogistics,
  } = useCreateInvoice();
  const {
    bidsRequestSubmit,
    remarksModalVisible,
    setRemarksModalVisible,
    handleRemarksSubmit,
  } = useBidActions();

  const {
    purchaseOrderRequestSubmit,
  } = usePurchaseOrderAction();

  const {preOrderRequestSubmit} = usePreOrderAction();

  const { id } = useLocalSearchParams<{
    id?: string;
  }>();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const [openRejectModal, setOpenRejectModal] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState<string>("");
  const [rejectType, setRejectType] = useState<"REJECTED" | "RETURNED">(
    "REJECTED",
  );
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(
    null,
  );
  const [quotationTerms, setQuotationTerms] = useState<any>(null);
  const [publishStatus, setPublishStatus] = useState<string>("DRAFT");
  const [bidRemarks, setBidRemarks] = useState<string>("");
  const formikRef = React.useRef<any>(null);

  React.useEffect(() => {
    if (draftData?.invoice_number) {
      setInvoiceNumber(draftData?.invoice_number);
    }
  }, [draftData]);

  const formattedType = type
    ? type.charAt(0).toUpperCase() + type.slice(1)
    : "";

  const handleSubmit = async (values: any) => {
    try {
      const payload = buildPurchasePayload(values, id);
      const res = await dispatch(createManualPurchaseInvoice(payload)).unwrap();
      if (res?.status) {
        setOpen(false);
        showAlert(res?.message || "Invoice created successfully", "success");
      } else {
        showAlert(res?.message || "Something went wrong", "error");
      }
      // dispatch(
      //   getPurchaseInvoices({
      //     page: currentPage,
      //     per_page: pageSize,
      //     ...filters,
      //   }),
      // );
    } catch (e: any) {
      showAlert(e?.message || "Something went wrong", "error");
    }
  };

  const handleNotificationAction = async (
    invoiceId: string,
    current_status: "ACCEPTED" | "REJECTED" | "RETURNED",
    reason?: string,
  ) => {
    try {
      const res = await dispatch(
        markNotificationRead({
          purchase_invoice_id: invoiceId,
          current_status,
          ...(reason && { rejection_reason: reason }),
        }),
      ).unwrap();
      refetchDraftData((prev: any) => !prev);
      showAlert({
        type: "success",
        message:
          res?.message ||
          `Invoice ${current_status.toLocaleLowerCase()} Successfully`,
      });

      // fetchInvoices();
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err || `Failed to ${current_status.toLowerCase()} invoice`,
      });
    }
  };

  const handleRejectSubmit = (reason: string) => {
    if (!selectedInvoiceId) return;
    handleNotificationAction(selectedInvoiceId, rejectType, reason);
    setOpenRejectModal(false);
  };

  const handleFooterAction = (
    action: string,
    data: any,
    onSuccess?: () => void,
  ) => {
    const id = data?.purchase_invoice_id;
    if (!id) return;
    if (action === "accept") {
      handleNotificationAction(id, "ACCEPTED");
    }
    if (action === "reject") {
      setSelectedInvoiceId(id);
      setRejectType("REJECTED");
      setOpenRejectModal(true);
    }
    if (action === "returned") {
      setSelectedInvoiceId(id);
      setRejectType("RETURNED");
      setOpenRejectModal(true);
    }
  };

  const handlePublish = (status: string, action?: string) => {
    if (type === "quotation") {
      setPublishStatus(status);
      formikRef.current?.submitForm();
    } else {
      publishDraft(status);
    }
  };

  return (
    <>
      <ScreenLoader visible={isLoading || draftLoading} text="Please wait..." />
      {/* model  */}
      <ReusableModal visible={open} onClose={() => setOpen(false)}>
        {type === "purchase" ? (
          <>
            <PurchaseInvoiceStepOneForm
              type={type}
              validationSchema={validationSchema}
              onClose={() => setOpen(false)}
              onSubmit={handleSubmit}
            />
          </>
        ) : (
          <>
            <InvoiceStepOneForm
              type={type}
              onClose={() => setOpen(false)}
              // validationSchema={validationSchema} invoicePreferenceData
              onSubmit={(values: any) => {
                refetchDraftData(true);
                setOpen(false);
              }}
              invPrefData={null}
              invoiceDraftData={draftData}
            />
          </>
        )}
      </ReusableModal>

      <ReusableModal visible={!!modalType} onClose={() => setModalType(null)}>
        {modalType === "REQUEST_PAYMENT" && (
          <InvoiceRequestPayment
            onClose={() => setModalType(null)}
            onSubmit={(values: any) => {
              // handleSubmitRequest("REQUEST_PAYMENT", values);
              handleSubmitRequest("REQUEST_PAYMENT", values, null, () => {
                refetchDraftData((prev) => !prev);
              });
            }}
            rowData={tableRowData}
          />
        )}

        {modalType === "RECORD_PAYMENT" && (
          <RecordManualPaymentForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest("RECORD_PAYMENT", values, resetForm, () => {
                refetchDraftData((prev) => !prev);
              });
            }}
            isLoading={isLoading}
            rowData={tableRowData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
        {modalType === "MANUAL_PAYMENT_DETAILS" && (
          <ManualPaymentDetailsForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest(
                "MANUAL_PAYMENT_DETAILS",
                values,
                resetForm,
                () => {
                  refetchDraftData((prev) => !prev);
                },
              );
            }}
            isEditMode={false}
            isLoading={isLoading}
            rowData={tableRowData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}

        {modalType === "REQUEST_FINANCING" && (
          <RequestFinancingForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any) => {
              handleSubmitRequest("REQUEST_FINANCING", values, null, () => {
                refetchDraftData((prev) => !prev);
              });
            }}
            isLoading={isLoading}
            rowData={tableRowData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}

        {modalType === "MARK_INVOICE_FINANCE" && (
          <MarkInvoiceFinanceForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any) => {
              handleSubmitRequest("MARK_INVOICE_FINANCE", values, null, () => {
                refetchDraftData((prev) => !prev);
              });
            }}
            isLoading={isLoading}
            rowData={tableRowData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}

        {modalType === "REQUEST_CANCEL" && (
          <InvoiceCancelForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any) => {
              handleSubmitRequest("REQUEST_CANCEL", values, null, () => {
                refetchDraftData((prev) => !prev);
              });
            }}
            rowData={{}}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}

        {modalType === "LOGISTICS_UPDATE" && (
          <InvoiceLogisticsForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any) => {
              handleSubmitRequest("LOGISTICS_UPDATE", values, null, () => {
                refetchDraftData((prev) => !prev);
              });
            }}
            isLoading={isLoading}
            rowData={tableRowData}
            logisticsDetailsData={logisticsDetailsData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
      </ReusableModal>

      <ScrollView className="flex-1">
        <View className=" flex flex-row justify-between">
          <View className=" flex-col ">
            <View>
              <Text className="text-2xl font-semibold text-gray-900">
                {type === "bids" || type === "purchase-order"
                  ? `${formattedType}`
                  : `${formattedType} Invoice`}
              </Text>
            </View>
            <Text className="text-purple-600 text-sm mt-1">
              {type === "bids" || type === "purchase-order"
                ? `Finances / ${formattedType}`
                : `Finances / ${formattedType} Invoices`}
            </Text>
          </View>
        </View>

        <View className="flex flex-col gap-4 mt-4 ">
          <InfoCard
            type={type}
            draftData={draftData}
            invoicePrefData={invoicePreferenceData}
            onEditSeller={handleEditPreference}
            onEditBuyer={handleEditBuyerInfo}
            isEditState={isEditState}
          />

          <InvoiceInputeField
            type={type}
            loadingValueChange={(value: any) => {
              setCreateLoading(value);
            }}
            invoiceId={invoiceId ?? ""}
            invoiceData={invoiceData}
            draftData={draftData}
            // setInvoiceData={setInvoiceData}
            handleGetItems={handleGetItems}
            isEditState={isEditState}
          />
        </View>

        {(type === "sales" ||
          (type === "purchase" && logisticsDetailsData)) && (
            <LogisticsDeliveryView
              logisticsDetailsData={logisticsDetailsData}
              type={type}
              onClickLogistics={(val) => handleClickLogistics(val)}
            />
          )}

        <InvoiceLifeCycleTable
          type={type}
          invoiceNumber={invoiceNumber}
          invoiceLifeCycleData={invoiceLifeCycleData}
        />

        {type !== "purchase" &&
          type !== "quotation" &&
          type !== "bids" &&
          type !== "purchase-order" &&
          type !== "pre-order" && (
            <InfoInlineRow
              draftData={draftData}
              invoicePreferenceData={invoicePreferenceData}
              handleEditPreference={handleEditPreference}
              isEditState={isEditState}
            />
          )}

        {(type === "quotation" ||
          type === "bids" ||
          type === "purchase-order" ||
          type === "pre-order") && (
            <Formik
              innerRef={formikRef}
              initialValues={quotationInitialValues}
              validationSchema={quotationValidationSchema}
              onSubmit={(values) => {
                if (type === "quotation") {
                  quotationPublishDraft(publishStatus, values);
                }
              }}
            >
              {({ values, setFieldValue, errors, touched }) => {
                return (
                  <>
                    <PaymentTermsComponent
                      type={type}
                      values={values}
                      isEditState={isEditState}
                      draftData={draftData}
                      paymentTerms={paymentTerms || []}
                      setFieldValue={setFieldValue}
                      errors={errors as any}
                      touched={touched}
                    />
                  </>
                );
              }}
            </Formik>
          )}

        {type === "bids" && (
          // <Remarks
          //   value={bidRemarks}
          //   onChange={setBidRemarks}
          // />
          <RemarksModal
            visible={remarksModalVisible}
            onClose={() => setRemarksModalVisible(false)}
            onSubmit={handleRemarksSubmit}
            action={selectedAction as "accept" | "reject" | "negotiate"}
          />
        )}

        <NewFooterActions
          type={type}
          quotationTerms={quotationTerms}
          clickPublishInvoiceDraft={handlePublish}
          handleTableAction={handleTableAction}
          bidsRequestSubmit={bidsRequestSubmit}
          handleQuotationTableAction={handleQuotationTableAction}
          handleBidsTableAction={bidsTableAction}
          handlePurchaseOrderAction={purchaseOrderRequestSubmit}
          handlePreOrderAction={preOrderRequestSubmit}
          isEditState={isEditState}
          draftData={draftData}
          onAction={handleFooterAction}
          selectedAction={selectedAction}
          setSelectedAction={setSelectedAction}
          refetchDraftData={refetchDraftData}
          isShowProceed={
            draftData ? getSelectActionButton(draftData, type) : []
          }
          bidRemarks={bidRemarks}
        />

        <RejectReasonModal
          visible={openRejectModal}
          onClose={() => setOpenRejectModal(false)}
          onSubmit={handleRejectSubmit}
          action={rejectType === "REJECTED" ? "REJECT" : "RETURN"}
        />
      </ScrollView>
    </>
  );
};
export default CreateInvoiceScreen;
