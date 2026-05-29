import ScreenLoader from "@/components/custom/ScreenLoader";
import React from "react";
import { View } from "react-native";
import InvoiceHeader from "../add-item-invoice/components/createInvoiceComponents/InvoiceHeader";

import InvoiceCancelForm from "../sales-invoices/components/forms/InvoiceCancelForm";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import PaymentDetailsView from "./components/PaymentDetailsView";
import PaymentsRequestTable from "./components/PaymentsRequestTable";
import { usePaymentsRequest } from "./services/usePaymentsHistory";

const PaymentHistoryHomePage: React.FC = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    paymentsRequestData,
    setCurrentPage,
    setPageSize,
    modalType,
    setModalType,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    paymentsTableAction,
    tableRowData,
  } = usePaymentsRequest();

  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <ScreenLoader visible={isLoading} text="Please wait..." />

      <InvoiceHeader
        title="Payment History"
        subTitle="Invoice / Receipts & Payments / Payment History"
      />
      <ReusableModal visible={!!modalType} onClose={() => setModalType(null)}>
        {(modalType === "REQUEST_REJECT" ||
          modalType === "REQUEST_CONFIRM") && (
          <InvoiceCancelForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest(modalType, values, resetForm);
            }}
            isLoading={isLoading}
            fromPage={modalType}
            rowData={tableRowData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
        {modalType === "PAYMENT_DETAILS_VIEW" && (
          <PaymentDetailsView
            onClose={() => setModalType(null)}
            data={tableRowData}
            // isSellerBusiness={tableRowData.isSellerBusiness}
          />
        )}
      </ReusableModal>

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
          paymentsHistoryTableAction={(type, row) => {
            paymentsTableAction(type, row);
          }}
        />
      </View>
    </View>
  );
};

export default PaymentHistoryHomePage;
