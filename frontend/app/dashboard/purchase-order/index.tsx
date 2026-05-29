import IconTextButton from "@/components/custom/IconTextButton";
import React from "react";
import { ScrollView, Text, View } from "react-native";

import InvoiceStepOneForm from "../sales-invoices/components/forms/InvoiceStepOneForm";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import PurchaseOrderTable from "./components/PurchaseOrderTable";
import { usePurchaseOrders } from "./services/usePurchaseOrders";

const PurchaseOrderList = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    setCurrentPage,
    setPageSize,
    purchaseOrderAction,
    formattedPOList,
    handleNewInvoice,
    invoicePreferenceData,
    modalType,
    setModalType,
    handleCreatePurchaseOrder,
    showMore,
    setShowMore,
    filters,
    setFilters,
  } = usePurchaseOrders();

  return (
    <ScrollView className="flex-1 px-5 py-4">
      {/* HEADER */}
      <View className="flex-col md:flex-row md:justify-between mb-6 gap-4">
        <View>
          <Text className="text-2xl font-semibold">Purchase Orders</Text>
          <Text className="text-sm text-blue-600 mt-1">
            Dashboard / Marketplace / Purchase Orders
          </Text>
        </View>

        <View className="flex-col sm:flex-row gap-3 mt-2 md:mt-4">
          <IconTextButton
            title="New Purchase Order"
            iconName="add"
            onPress={() => handleNewInvoice()}
          />
        </View>
      </View>

      <PurchaseOrderTable
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        data={formattedPOList}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size: any) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        handleAction={purchaseOrderAction}
        showMore={showMore}
        setShowMore={setShowMore}
        filters={filters}
        setFilters={setFilters}
      />
      <ReusableModal
        visible={modalType === "CREATE_INVOICE"}
        onClose={() => setModalType(null)}
      >
        <InvoiceStepOneForm
          type="purchase-order"
          onSubmit={(values: any) => {
            handleCreatePurchaseOrder(values);
          }}
          onClose={() => setModalType(null)}
          // validationSchema={validationSchema}
          invPrefData={invoicePreferenceData?.invoice_preferences[0]}
          latestInvoiceNo={invoicePreferenceData?.latest_invoice_number}
        />
      </ReusableModal>
    </ScrollView>
  );
};

export default PurchaseOrderList;
