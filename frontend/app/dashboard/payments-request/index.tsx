import ScreenLoader from "@/components/custom/ScreenLoader";
import React from "react";
import { View } from "react-native";
import InvoiceHeader from "../add-item-invoice/components/createInvoiceComponents/InvoiceHeader";

import InvoiceCancelForm from "../sales-invoices/components/forms/InvoiceCancelForm";
import ManualPaymentDetailsForm from "../sales-invoices/components/forms/ManualPaymentDetailsForm";
import RecordManualPaymentForm from "../sales-invoices/components/forms/RecordManualPaymentForm";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import PaymentRequestView from "./components/PaymentRequestView";
import PaymentsRequestTable from "./components/PaymentsRequestTable";
import { usePaymentsRequest } from "./services/usePaymentsRequest";

const PaymentsRequestHomePage: React.FC = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    paymentsRequestData,
    setCurrentPage,
    setPageSize,
    paymentsTableAction,
    setModalType,
    isEditMode,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
  } = usePaymentsRequest();

  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <ScreenLoader visible={isLoading} text="Please wait..." />

      <ReusableModal visible={!!modalType} onClose={() => setModalType(null)}>
        {modalType === "MANUAL_PAYMENT_DETAILS" && (
          <ManualPaymentDetailsForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest("MANUAL_PAYMENT_DETAILS", values, resetForm);
            }}
            isLoading={isLoading}
            rowData={tableRowData}
            isEditMode={isEditMode}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}

        {modalType === "PAYMENT_REQUEST_DETAILS" && (
          <PaymentRequestView
            onClose={() => setModalType(null)}
            data={tableRowData}
            isSellerBusiness={tableRowData.isSellerBusiness}
          />
        )}

        {modalType === "REQUEST_REJECT" && (
          <InvoiceCancelForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest("REQUEST_REJECT", values, resetForm);
            }}
            isLoading={isLoading}
            fromPage="PAYMENTS_REQUEST"
            rowData={{}}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
        {modalType === "REQUEST_CANCEL" && (
          <InvoiceCancelForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest("REQUEST_CANCEL", values, resetForm);
            }}
            isLoading={isLoading}
            fromPage="PAYMENTS_CANCEL"
            rowData={{}}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
        {modalType === "RECORD_PAYMENT_DETAILS" && (
          <RecordManualPaymentForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest("RECORD_PAYMENT_DETAILS", values, resetForm);
            }}
            isLoading={isLoading}
            rowData={tableRowData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
      </ReusableModal>

      <InvoiceHeader
        title="Payment Request"
        subTitle="Invoice / Receipts & Payments / Payment Request"
      />

      <View className="py-5">
        <PaymentsRequestTable
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          data={paymentsRequestData}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          handlePaymentsTableAction={(type, row) => {
            paymentsTableAction(type, row);
          }}
        />
      </View>
    </View>
  );
};

export default PaymentsRequestHomePage;
