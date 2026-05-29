import CustomButton from "@/components/custom/CustomButton";
import ScreenLoader from "@/components/custom/ScreenLoader";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import PageHeader from "../components/PageHeader";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import CategoryForm from "./components/CategoryForm";
import CategoryRequestTable from "./components/CategoryRequestTable";
import { useCategoryRequest } from "./services/useCategoryRequest";

const CategoryHomeScreen = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    categoryData,
    industriesList,
    setCurrentPage,
    setPageSize,
    categoryTableAction,
    setModalType,
    isEditMode,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    handleClickAdd,
  } = useCategoryRequest();

  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <ScreenLoader visible={isLoading} text="Please wait..." />
      <ReusableModal visible={!!modalType} onClose={() => setModalType(null)}>
        {(modalType === "ADD_CATEGORY" || modalType === "UPDATE_CATEGORY") && (
          <CategoryForm
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest(modalType as any, values, resetForm);
            }}
            onClose={() => setModalType(null)}
            isLoading={isLoading}
            categoryData={tableRowData}
            industriesList={industriesList}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
      </ReusableModal>
      {/* HEADER */}
      <PageHeader
        title="Category Management"
        subtitle="Dashboard / Category"
        subtitleIcon="settings-outline"
        showBackButton={true}
        onBackPress={() => router.back()}
      />

      <View className="flex-1 self-end">
        <CustomButton
          title={"Add Category"}
          gradient
          onPress={handleClickAdd}
        />
      </View>
      {/* TABLE */}
      <View className="">
        <CategoryRequestTable
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          data={categoryData}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          handleCategoryTableAction={(type, row) => {
            categoryTableAction(type, row);
          }}
        />
      </View>
    </View>
  );
};

export default CategoryHomeScreen;
