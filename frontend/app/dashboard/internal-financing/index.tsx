import ScreenLoader from "@/components/custom/ScreenLoader";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import PageHeader from "../components/PageHeader";
import ExternalFinanceDetailsView from "../external-financing/components/ExternalFinanceDetailsView";
import FilterBar from "../sales-invoices/components/FilterBar";
import InvoiceCancelForm from "../sales-invoices/components/forms/InvoiceCancelForm";
import MarkFinanceDisburseForm from "../sales-invoices/components/forms/MarkFinanceDisburseForm";
import MarkInvoiceFinanceForm from "../sales-invoices/components/forms/MarkInvoiceFinanceForm";
import RequestFinancingForm from "../sales-invoices/components/forms/RequestFinancingForm";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import { filtersInputes } from "./components/FiltersInputes";
import InternalFinanceRequestTable from "./components/InternalFinanceRequestTable";
import { useInternalFinance } from "./services/useInternalFinanceRequest";

const BusinessHomeScreen = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    allInternalFinanceData,
    setCurrentPage,
    setPageSize,
    internalFinanceTableAction,
    setModalType,
    isEditMode,
    setIsEditMode,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    showMore,
    filters,
    loginSource,
    setFilters,
    lendersListData,
  } = useInternalFinance();
  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <ScreenLoader visible={isLoading} text="Please wait..." />
      <ReusableModal visible={!!modalType} onClose={() => setModalType(null)}>
        {(modalType === "REQUEST_CANCEL" ||
          modalType === "REQUEST_REJECT" ||
          modalType === "REQUEST_CONFIRM") && (
          <InvoiceCancelForm
            onClose={() => setModalType(null)}
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest(modalType, values, resetForm);
            }}
            label="Reject Or Cancel Finance Request"
            isLoading={isLoading}
            rowData={tableRowData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
        {modalType === "REQUEST_FINANCING" && (
          <RequestFinancingForm
            onClose={() => {
              setIsEditMode(false);
              setModalType(null);
            }}
            onSubmit={(values: any) => {
              handleSubmitRequest("REQUEST_FINANCING", values);
            }}
            label="Update Financing Request"
            isEditMode={isEditMode}
            isLoading={isLoading}
            rowData={tableRowData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
        {modalType === "REQUEST_APPROVE" && (
          <MarkInvoiceFinanceForm
            onClose={() => {
              setIsEditMode(false);
              setModalType(null);
            }}
            onSubmit={(values: any) => {
              handleSubmitRequest("REQUEST_APPROVE", values);
            }}
            label="Approve Financing Request"
            isEditMode={isEditMode}
            loginSource={loginSource}
            isLoading={isLoading}
            rowData={tableRowData}
            lendersList={lendersListData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}

        {modalType === "INTERNAL_FINANCE_DETAILS_VIEW" && (
          <ExternalFinanceDetailsView
            onClose={() => setModalType(null)}
            data={tableRowData}
            fromPage="internal_finance"
            // isSellerBusiness={tableRowData.isSellerBusiness}
          />
        )}
        {modalType === "FINANCE_DISBURSE" && (
          <MarkFinanceDisburseForm
            onClose={() => {
              setIsEditMode(false);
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
      </ReusableModal>
      {/* HEADER */}
      <PageHeader
        title="Internal Financing"
        subtitle="Dashboard / Internal Financing"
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
        <InternalFinanceRequestTable
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          data={allInternalFinanceData}
          onPageChange={setCurrentPage}
          loginSource={loginSource}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          handleInternalFinanceAction={(type, row) => {
            internalFinanceTableAction(type, row);
          }}
        />
      </View>
    </View>
  );
};

export default BusinessHomeScreen;
