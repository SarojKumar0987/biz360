import ScreenLoader from "@/components/custom/ScreenLoader";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import PageHeader from "../components/PageHeader";
import FilterBar from "../sales-invoices/components/FilterBar";
import BusinessRequestTable from "./components/BusinessRequestTable";
import { filtersInputes } from "./components/FiltersInputes";
import { useBusinessRequest } from "./services/useBusinessRequest";

const BusinessHomeScreen = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    allBusinessRequestData,
    setCurrentPage,
    setPageSize,
    businessTableAction,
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
  } = useBusinessRequest();
  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <ScreenLoader visible={isLoading} text="Please wait..." />
      {/* HEADER */}
      <PageHeader
        title="Business Management"
        subtitle="Dashboard / Business Management"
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
        <BusinessRequestTable
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          data={allBusinessRequestData}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          handleBusinessTableAction={(type, row) => {
            businessTableAction(type, row);
          }}
        />
      </View>
    </View>
  );
};

export default BusinessHomeScreen;
