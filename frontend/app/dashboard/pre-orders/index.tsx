// PreOrderList.tsx

import React from "react";
import { ScrollView, Text, View } from "react-native";

import PreOrderTable from "./components/PreOrderTable";
import { usePreOrders } from "./services/usePreorderRequest";

const PreOrderList = () => {

  const {
    currentPage,
    totalPages,
    pageSize,
    setCurrentPage,
    setPageSize,
    formattedPOList,
    preOrderAction,
    showMore,
    setShowMore,
    filters,
    setFilters,

  } = usePreOrders();

  return (
    <ScrollView className="flex-1 px-5 py-4">

      {/* HEADER */}
      <View className="flex-col md:flex-row md:justify-between mb-6 gap-4">

        <View>
          <Text className="text-2xl font-semibold">
            Pre Orders
          </Text>

          <Text className="text-sm text-blue-600 mt-1">
            Dashboard / Marketplace / Pre Orders
          </Text>
        </View>
      </View>

      {/* TABLE */}
      <PreOrderTable
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        data={formattedPOList}
        onPageChange={setCurrentPage}
        onPageSizeChange={(size: any) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        handleAction={preOrderAction}
        showMore={showMore}
        setShowMore={setShowMore}
        filters={filters}
        setFilters={setFilters}
      />
    </ScrollView>
  );
};

export default PreOrderList;