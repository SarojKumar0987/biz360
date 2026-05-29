// userView.tsx

import React from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";

import CustomPagination from "@/components/custom/CustomPagination";
import GlobalSearchField from "@/components/dashboard/GlobalSearchField";
import ProgramCard from "../program/ProgramCard";
import ProgramDetailsModal from "../program/ProgramDetailsModal";

const UserView = (props: any) => {
  const {
    list,
    pagination,
    loading,
    error,
    currentPage,
    pageSize,
    searchText,

    setCurrentPage,
    setPageSize,
    setSearchText,
    handleJoin,
    businessId,
    setSelectedId,
    setDetailsVisible,
    selectedId,
    detailsVisible,
  } = props;

  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const totalPages = pagination?.last_page || 1;

  const formatDate = (date?: string | null) => {
    if (!date) return "-";
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  const handleNavigate = (
    id?: string,
    mode: "create" | "edit" | "view" = "create",
  ) => {
    setSelectedId(id);
    setDetailsVisible(true);
  };

  return (
    <ScrollView className="flex-1 bg-slate-100">
      <View className="max-w-[1400px] w-full self-center px-6 py-8">
        {/* HEADER */}
        <View className="flex-row justify-between mb-8">
          <Text className="text-3xl font-bold">Program List</Text>
        </View>

        {/* SEARCH */}
        <View className="items-center mb-6">
          <View className="w-full md:w-[400px]">
            <GlobalSearchField
              value={searchText}
              onChange={setSearchText}
              placeHolder="Search program..."
            />
          </View>
        </View>

        {/* PAGINATION */}
        <View className="flex-row justify-end mb-6">
          <CustomPagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
          />
        </View>

        {/* ERROR */}
        {error && (
          <Text className="text-red-600 text-center mb-6">{error}</Text>
        )}

        {/* LOADING */}
        {loading && (
          <View className="py-20">
            <ActivityIndicator size="large" />
          </View>
        )}

        {/* EMPTY */}
        {!loading && list?.length === 0 && (
          <Text className="text-center text-gray-500 py-20">
            No programs found
          </Text>
        )}

        {/* CARDS */}
        <View className="flex flex-row flex-wrap justify-start gap-3">
          {list?.map((item: any) => (
            <ProgramCard
              key={item.program_id}
              item={item}
              businessId={businessId}
              formatDate={formatDate}
              onJoin={(id: string) => handleJoin(id)}
              loading={loading}
              onView={(id) => handleNavigate(id, "view")}
            />
          ))}
        </View>
      </View>

      {/* MODAL */}
      <ProgramDetailsModal
        id={selectedId}
        visible={detailsVisible}
        onClose={() => setDetailsVisible(false)}
        formatDate={formatDate}
        handleAdd={(type, id) => console.log(type, id)}
      />
    </ScrollView>
  );
};

export default UserView;
