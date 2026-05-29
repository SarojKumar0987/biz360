import ScreenLoader from "@/components/custom/ScreenLoader";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import PageHeader from "../components/PageHeader";
import FilterBar from "../sales-invoices/components/FilterBar";
import InvoiceCancelForm from "../sales-invoices/components/forms/InvoiceCancelForm";
import MarkFinanceDisburseForm from "../sales-invoices/components/forms/MarkFinanceDisburseForm";
import MarkInvoiceFinanceForm from "../sales-invoices/components/forms/MarkInvoiceFinanceForm";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import ExternalFinanceDetailsView from "./components/ExternalFinanceDetailsView";
import ExternalFinanceTable from "./components/ExternalFinanceTable";
import { filtersInputes } from "./components/FiltersInputes";
import { useExternalFinance } from "./services/useExternalFinance";

const ExternalFinanceHomeScreen = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    allExternalFinanceData,
    setCurrentPage,
    setPageSize,
    externalFinanceTableAction,
    setModalType,
    isEditMode,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    showMore,
    filters,
    setFilters,
    loginSource,
  } = useExternalFinance();
  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <ScreenLoader visible={isLoading} text="Please wait..." />

      <ReusableModal visible={!!modalType} onClose={() => setModalType(null)}>
        {(modalType === "REQUEST_CANCEL" ||
          modalType === "REQUEST_CONFIRM") && (
          <InvoiceCancelForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest(modalType, values, resetForm);
            }}
            label="Cancel Finance Request"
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
            isEditMode={isEditMode}
            label="Update Finance Details"
            isLoading={isLoading}
            rowData={tableRowData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}

        {modalType === "FINANCE_DISBURSE" && (
          <MarkFinanceDisburseForm
            onClose={() => {
              setModalType(null);
            }}
            onSubmit={(values: any) => {
              handleSubmitRequest("FINANCE_DISBURSE", values);
            }}
            label="Disburse Financing"
            isEditMode={isEditMode}
            loginSource={loginSource}
            isLoading={isLoading}
            rowData={tableRowData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
        {modalType === "EXTERNAL_FINANCE_DETAILS_VIEW" && (
          <ExternalFinanceDetailsView
            onClose={() => setModalType(null)}
            data={tableRowData}

            // isSellerBusiness={tableRowData.isSellerBusiness}
          />
        )}
      </ReusableModal>
      {/* HEADER */}
      <PageHeader
        title="External Financing"
        subtitle="Dashboard / External Financing"
        subtitleIcon="settings-outline"
        showBackButton={true}
        onBackPress={() => router.back()}
      />

      <FilterBar
        isMoreFilter={showMore}
        filters={filtersInputes}
        values={filters}
        onChange={(key: any, value: any) => {
          setFilters((prev) => ({ ...prev, [key]: value }));
        }}
      />
      {/* TABLE */}

      <View className="">
        <ExternalFinanceTable
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          data={allExternalFinanceData}
          loginSource={loginSource}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          handlexternalFinanceTableAction={(type, row) => {
            externalFinanceTableAction(type, row);
          }}
        />
      </View>
    </View>
  );
};

export default ExternalFinanceHomeScreen;
