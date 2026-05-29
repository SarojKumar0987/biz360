import ScreenLoader from "@/components/custom/ScreenLoader";
import React from "react";
import { View } from "react-native";
import InvoiceHeader from "../add-item-invoice/components/createInvoiceComponents/InvoiceHeader";

import InvoiceCancelForm from "../sales-invoices/components/forms/InvoiceCancelForm";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import PaymentsRequestTable from "./components/PaymentsReceiptsTable";
import ReceiptDetailsView from "./components/ReceiptDetailsView";
import { usePaymentsRequest } from "./services/usePaymentsReceipts";

const PaymentsRequestHomePage: React.FC = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    paymentsReceiptsData,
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
        title="Payment Receipts"
        subTitle="Invoice / Receipts & Payments / Receipts"
      />

      <ReusableModal visible={!!modalType} onClose={() => setModalType(null)}>
        {modalType === "REQUEST_REJECT" ||
          (modalType === "REQUEST_CONFIRM" && (
            <InvoiceCancelForm
              onClose={() => setModalType(null)}
              onSubmit={(values: any, resetForm: any) => {
                handleSubmitRequest(modalType, values, resetForm);
              }}
              isLoading={isLoading}
              fromPage="PAYMENTS_REQUEST"
              rowData={{}}
              apiErrorMessage={apiErrorMessage}
              setApiErrorMessage={setApiErrorMessage}
            />
          ))}

        {modalType === "RECEIPT_DETAILS_VIEW" && (
          <ReceiptDetailsView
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
          data={paymentsReceiptsData}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          paymentsReceiptsTableAction={(type, row) => {
            paymentsTableAction(type, row);
          }}
        />
      </View>
    </View>
  );
};

export default PaymentsRequestHomePage;
