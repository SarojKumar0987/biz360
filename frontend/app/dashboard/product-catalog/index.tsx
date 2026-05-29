import CustomButton from "@/components/custom/CustomButton";
import ScreenLoader from "@/components/custom/ScreenLoader";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import PageHeader from "../components/PageHeader";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import CatalogForm from "./components/CatalogForm";
import CatalogRequestTable from "./components/CatalogRequestTable";
import { useCatalogRequest } from "./services/useCatalogRequest";

const CatalogHomeScreen = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    catalogData,
    industriesList,
    categoriesList,
    subcategoriesList,
    setCurrentPage,
    setPageSize,
    catalogTableAction,
    setModalType,
    isEditMode,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    handleClickAdd,
  } = useCatalogRequest();

  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <ScreenLoader visible={isLoading} text="Please wait..." />
      <ReusableModal visible={!!modalType} onClose={() => setModalType(null)}>
        {modalType === "ADD_CATALOG" && (
          <CatalogForm
            onSubmit={(values: any, resetForm: any) => {
              handleSubmitRequest("ADD_CATALOG", values, resetForm);
            }}
            onClose={() => setModalType(null)}
            isLoading={isLoading}
            catalogData={tableRowData}
            industriesList={industriesList}
            categoriesList={categoriesList}
            subcategoriesList={subcategoriesList}
            apiErrorMessage={apiErrorMessage}
            setApiErrorMessage={setApiErrorMessage}
          />
        )}
      </ReusableModal>
      {/* HEADER */}
      <PageHeader
        title="Product Catalog"
        subtitle="Dashboard / Catalog"
        subtitleIcon="settings-outline"
        showBackButton={true}
        onBackPress={() => router.back()}
      />

      <View className="flex-1 self-end">
        <CustomButton
          title={"Add Product"}
          gradient
          onPress={handleClickAdd}
        />
      </View>
      {/* TABLE */}
      <View className="">
        <CatalogRequestTable
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          data={catalogData}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          handleCatalogTableAction={(type, row) => {
            catalogTableAction(type, row);
          }}
        />
      </View>
    </View>
  );
};

export default CatalogHomeScreen;
