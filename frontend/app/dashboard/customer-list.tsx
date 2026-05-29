import React from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import CustomButton from "@/components/custom/CustomButton";
import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import {
  getCustomerColumns
} from "@/utility/siteConfig";

const CustomerList = (props: any) => {
  const {
    list,
    pagination,
    loading,
    error,
    currentPage,
    pageSize,
    filters,
    setCurrentPage,
    setPageSize,
    setFilters,
    handleNavigate,
    getCustomActions,
  } = props;

  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const totalPages = pagination?.last_page || 1;

  const tableData = (Array.isArray(list) ? list : [])
    .filter((item) => item)
    .map((item: any) => {
      const address = Array.isArray(item?.addresses) ? item.addresses[0] : null;

      return {
        id: item?.customer_id ?? "",

        customer_name: item?.customer_name ?? "-",
        gstin: item?.gstin ?? "-",
        email: item?.email ?? "-",
        phone: item?.phone ?? "-",

        city: address?.city ?? "-",
        state: address?.state ?? "-",
        pincode: address?.pincode ?? "-",
        country: address?.country ?? "-",

        address: address
          ? `${address?.address_line_1 ?? ""} ${address?.address_line_2 ?? ""}`
          : "-",
      };
    });

  const columns: any = getCustomerColumns() || [];

  return (
    <ScrollView className="flex-1">
      {/* ERROR */}
      {error && (
        <View className="bg-red-50 border border-red-200 p-4 rounded-lg mb-4">
          <Text className="text-red-600 text-center font-medium">{error}</Text>
        </View>
      )}

      {/* HEADER */}
      <View className="flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <Text className="text-2xl font-semibold text-gray-900">
          Customer List
        </Text>

        <CustomButton
          title="Add Customer"
          iconName="add"
          gradient
          onPress={() => handleNavigate?.()}
        />
      </View>

      {/* FILTER */}
      {/* <FilterBar
        isMoreFilter={false}
        filters={customerFiltersConfig || []}
        values={filters || {}}
        onChange={(key: any, value: any) => {
          setCurrentPage(1);
          setFilters((prev: any) => ({
            ...(prev || {}),
            [key]: value,
          }));
        }}
      /> */}

      {/* PAGINATION */}
      <CustomPagination
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={(page) => setCurrentPage(page)}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
      />

      {/* TABLE */}
      <View
        className={`bg-white rounded-xl shadow-sm border border-gray-200 ${
          isTablet ? "p-6 mt-6" : "p-4 mt-4"
        }`}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#3b82f6" />
        ) : Array.isArray(tableData) && tableData.length > 0 ? (
          <CustomTable
            columns={columns}
            data={tableData}
            getCustomActions={getCustomActions}
          />
        ) : (
          <Text className="text-center text-gray-500 py-6">
            No customers found
          </Text>
        )}
      </View>
    </ScrollView>
  );
};

export default CustomerList;
