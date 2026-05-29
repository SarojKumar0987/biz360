import CustomButton from "@/components/custom/CustomButton";
import ScreenLoader from "@/components/custom/ScreenLoader";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import PageHeader from "../components/PageHeader";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import IndustryForm from "./components/IndustryForm";
import IndustryRequestTable from "./components/IndustryRequestTable";
import { useRfqRequest } from "./services/useIndustryRequest";

const IndustryHomeScreen = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    industryRequestData,
    setCurrentPage,
    setPageSize,
    industryTableAction,
    setModalType,
    isEditMode,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    handleClickAdd,
  } = useRfqRequest();
  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <ScreenLoader visible={isLoading} text="Please wait..." />
      <ReusableModal visible={!!modalType} onClose={() => setModalType(null)}>
        {(modalType === "ADD_INDUSTRY" || modalType === "UPDATE_INDUSTRY") && (
          <IndustryForm
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest(modalType, values, resetForm);
            }}
            onClose={() => setModalType(null)}
            isLoading={isLoading}
            // rowData={tableRowData}
            industryData={tableRowData}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
      </ReusableModal>
      {/* HEADER */}
      <PageHeader
        title="Industry Management"
        subtitle="Dashboard / Industry "
        subtitleIcon="settings-outline"
        showBackButton={true}
        onBackPress={() => router.back()}
      />

      <View className="  flex-1 self-end">
        <CustomButton
          title={"Add Industry"}
          gradient
          onPress={handleClickAdd}
        />
      </View>
      {/* TABLE */}

      <View className="">
        <IndustryRequestTable
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          data={industryRequestData}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          handleIndustryTableAction={(type, row) => {
            industryTableAction(type, row);
          }}
        />
      </View>
    </View>
  );
};

export default IndustryHomeScreen;
