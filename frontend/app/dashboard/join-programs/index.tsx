import ScreenLoader from "@/components/custom/ScreenLoader";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import PageHeader from "../components/PageHeader";
import ProgramDetailsModal from "../program/ProgramDetailsModal";
import FilterBar from "../sales-invoices/components/FilterBar";
import JoinProgramTable from "./components/JoinProgramTable";
import { ProgramsFiltersInputes } from "./components/ProgramsFiltersInputes";
import { useJoinProgramsRequest } from "./services/useJoinProgramsRequest";

const JoinProgramsHomeScreen = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    joinProgramData,
    setCurrentPage,
    setPageSize,
    joinProgramsTableAction,
    setModalType,
    isEditMode,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    setFilters,
    showMore,
    businessId,
    filters,
    setDetailsVisible,
    selectedId,
    detailsVisible,
    formatDate,
    loginSource,
  } = useJoinProgramsRequest();

  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <ScreenLoader visible={isLoading} text="Please wait..." />
      {/* HEADER */}
      <PageHeader
        title="Join Programs"
        subtitle="Dashboard / Program Managment / Join Programs"
        subtitleIcon="settings-outline"
        showBackButton={true}
        onBackPress={() => router.back()}
      />
      {/* TABLE */}

      <FilterBar
        isMoreFilter={showMore}
        filters={ProgramsFiltersInputes}
        values={filters}
        onChange={(key: any, value: any) => {
          setFilters((prev) => ({ ...prev, [key]: value }));
        }}
      />

      <View className="">
        <JoinProgramTable
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          data={joinProgramData}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          handleJoinProgramsTableAction={(type, row) => {
            joinProgramsTableAction(type, row);
          }}
        />
      </View>

      <ProgramDetailsModal
        id={selectedId}
        businessId={businessId}
        loginSource={loginSource}
        membershipData={tableRowData}
        visible={detailsVisible}
        onClose={() => setDetailsVisible(false)}
        formatDate={formatDate}
        handleAdd={(type, id) => console.log(type, id)}
      />
    </View>
  );
};

export default JoinProgramsHomeScreen;
