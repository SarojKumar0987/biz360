import ScreenLoader from "@/components/custom/ScreenLoader";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import PageHeader from "../components/PageHeader";
import RfqRequestTable from "./components/RfqRequestTable";
import { useRfqRequest } from "./services/useRfqRequest";

const RfqHomeScreen = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    rfqRequestData,
    setCurrentPage,
    setPageSize,
    rfqTableAction,
    setModalType,
    isEditMode,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
  } = useRfqRequest();
  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <ScreenLoader visible={isLoading} text="Please wait..." />
      {/* HEADER */}
      <PageHeader
        title="RFQ Management"
        subtitle="Dashboard / Marketplace / RFQ"
        subtitleIcon="settings-outline"
        showBackButton={true}
        onBackPress={() => router.back()}
      />
      {/* TABLE */}

      <View className="">
        <RfqRequestTable
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          data={rfqRequestData}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          handleRfqTableAction={(type, row) => {
            rfqTableAction(type, row);
          }}
        />
      </View>
    </View>
  );
};

export default RfqHomeScreen;
