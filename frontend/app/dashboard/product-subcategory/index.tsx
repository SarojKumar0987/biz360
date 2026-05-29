import CustomButton from "@/components/custom/CustomButton";
import ScreenLoader from "@/components/custom/ScreenLoader";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import PageHeader from "../components/PageHeader";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import SubcategoryForm from "./components/SubcategoryForm";
import SubcategoryRequestTable from "./components/SubcategoryRequestTable";
import { useSubcategoryRequest } from "./services/useSubcategoryRequest";

const SubcategoryHomeScreen = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    subcategoryData,
    industriesList,
    categoriesList,
    setCurrentPage,
    setPageSize,
    subcategoryTableAction,
    setModalType,
    isEditMode,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    handleClickAdd,
  } = useSubcategoryRequest();

  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <ScreenLoader visible={isLoading} text="Please wait..." />
      <ReusableModal visible={!!modalType} onClose={() => setModalType(null)}>
        {(modalType === "ADD_SUBCATEGORY" ||
          modalType === "UPDATE_SUBCATEGORY") && (
          <SubcategoryForm
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest(modalType, values, resetForm);
            }}
            onClose={() => setModalType(null)}
            isLoading={isLoading}
            subcategoryData={tableRowData}
            industriesList={industriesList}
            categoriesList={categoriesList}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
      </ReusableModal>
      {/* HEADER */}
      <PageHeader
        title="Subcategory Management"
        subtitle="Dashboard / Subcategory"
        subtitleIcon="settings-outline"
        showBackButton={true}
        onBackPress={() => router.back()}
      />

      <View className="flex-1 self-end">
        <CustomButton
          title={"Add Subcategory"}
          gradient
          onPress={handleClickAdd}
        />
      </View>
      {/* TABLE */}
      <View className="">
        <SubcategoryRequestTable
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          data={subcategoryData}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          handleSubcategoryTableAction={(type, row) => {
            subcategoryTableAction(type, row);
          }}
        />
      </View>
    </View>
  );
};

export default SubcategoryHomeScreen;
