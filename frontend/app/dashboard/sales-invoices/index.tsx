import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import IconTextButton from "@/components/custom/IconTextButton";
import ScreenLoader from "@/components/custom/ScreenLoader";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import FilterBar from "./components/FilterBar";
import { filtersConfig } from "./components/filtersSellsConfig";
import InvoiceCancelForm from "./components/forms/InvoiceCancelForm";
import InvoiceRequestPayment from "./components/forms/InvoiceRequestPayment";
import InvoiceStepOneForm from "./components/forms/InvoiceStepOneForm";
import ManualPaymentDetailsForm from "./components/forms/ManualPaymentDetailsForm";
import MarkInvoiceFinanceForm from "./components/forms/MarkInvoiceFinanceForm";
import RecordManualPaymentForm from "./components/forms/RecordManualPaymentForm";
import RequestFinancingForm from "./components/forms/RequestFinancingForm";
import ReusableModal from "./components/modal/ReusableModal";
import { getInvoiceActions } from "./salesInvoicesServices/invoiceActionHandler";
import { getSalesInvoiceColumns } from "./salesInvoicesServices/salesInvoiceColumns";
import { useSalesInvoices } from "./salesInvoicesServices/useSalesInvoices";

const SalesInvoices = () => {
  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    isLoading,
    modalType,
    setModalType,
    apiErrorMessage,
    setApiErrorMessage,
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
  } = useSalesInvoices();
  const columns = React.useMemo(() => getSalesInvoiceColumns(), []);

  return (
    <ScrollView className="flex-1 px-5 py-4">
      <ScreenLoader visible={isLoading} text="Please wait..." />
      {/* model  */}

      <ReusableModal visible={!!modalType} onClose={() => setModalType(null)}>
        {modalType === "CREATE_INVOICE" && (
          <InvoiceStepOneForm
            type="sales"
            onSubmit={(values: any) => {
              setModalType(null);
            }}
            onClose={() => setModalType(null)}
            validationSchema={validationSchema}
            invPrefData={invoicePreferenceData?.invoice_preferences[0]}
            latestInvoiceNo={invoicePreferenceData?.latest_invoice_number}
          />
        )}

        {modalType === "REQUEST_PAYMENT" && (
          <InvoiceRequestPayment
            onClose={() => setModalType(null)}
            onSubmit={(values: any) => {
              handleSubmitRequest("REQUEST_PAYMENT", values);
            }}
            rowData={tableRowData}
          />
        )}

        {modalType === "RECORD_PAYMENT" && (
          <RecordManualPaymentForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest("RECORD_PAYMENT", values, resetForm);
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
              handleSubmitRequest("MANUAL_PAYMENT_DETAILS", values, resetForm);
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
              handleSubmitRequest("REQUEST_FINANCING", values);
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
              handleSubmitRequest("MARK_INVOICE_FINANCE", values);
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
              handleSubmitRequest("REQUEST_CANCEL", values);
            }}
            rowData={{}}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
      </ReusableModal>

      {/* ===== HEADER ===== */}
      <View className="w-full flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <View>
          <Text className="text-2xl font-semibold text-gray-900">
            Sales Invoices
          </Text>

          <Text className="text-sm text-gray-500 mt-1">
            Dashboard / Invoices & Accounts / Sales Invoices
          </Text>
        </View>

        <View className="flex flex-row gap-3 mt-4 md:mt-0">
          <IconTextButton
            title={showMore ? "Hide Filter" : "More Filter"}
            iconName="filter"
            onPress={() => setShowMore(!showMore)}
          />
          <IconTextButton
            title="New Invoice"
            iconName="add"
            onPress={handleNewInvoice}
          />
        </View>
      </View>
      {/* ===== SEARCH & FILTER ===== */}
      <FilterBar
        isMoreFilter={showMore}
        filters={filtersConfig}
        values={filters}
        onChange={(key, value) =>
          setFilters((prev) => ({ ...prev, [key]: value }))
        }
      />

      <View>
        <CustomPagination
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          onPageChange={(page: any) => setCurrentPage(page)}
          onPageSizeChange={(size: any) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
        <View className="bg-white rounded-xl border border-gray-200 mt-6">
          {invoiceData?.length !== 0 ? (
            <CustomTable
              enableTooltip={false}
              columns={columns as any}
              data={invoiceData}
              onView={(row) => handleTableAction("view", row)}
              onEdit={(row) => handleTableAction("edit", row)}
              onDelete={(row) => handleTableAction("delete", row)}
              getCustomActions={(row) =>
                getInvoiceActions(row, handleTableAction)
              }
            />
          ) : (
            <EmptyState
              message="No Records Found. Please click on"
              actionText="+ New Invoice"
              onAction={handleNewInvoice}
            />
          )}
        </View>
      </View>
    </ScrollView>
  );
};

export default SalesInvoices;
