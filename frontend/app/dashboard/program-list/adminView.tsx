// adminView.tsx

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
import InviteProgramModal from "../program/InviteProgramModal";
import ProgramDetailsModal from "../program/ProgramDetailsModal";
import ProgramSchemeModal from "../program/ProgramSchemeModal";
import FilterBar from "../sales-invoices/components/FilterBar";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import { getProgramColumns } from "./config/adminColumns";
import { filtersConfig } from "./config/adminFilters";

const AdminView = (props: any) => {
  const {
    list,
    pagination,
    loading,
    error,
    currentPage,
    pageSize,
    filters,
    businessId,
    modal,

    setCurrentPage,
    setPageSize,
    setFilters,
    openModal,
    isAdmin,
    handleNavigate,
    getCustomActions,
    formatDate,
    fetchPrograms,
    handleSendInvite,
  } = props;

  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const totalPages = pagination?.last_page || 1;

  const isValidId = (val: any) =>
    val !== null && val !== undefined && val !== "";

  const tableData =
    list?.map((item: any) => {
      const anchorId = item.anchor_id ?? null;
      const isAnchor =
        isValidId(anchorId) && isValidId(businessId)
          ? anchorId === businessId
          : null;
      return {
        id: item.program_id,
        anchor_id: anchorId,
        program_code: item.program_code,
        program_name: item.program_name,
        program_type: item.program_type,
        visibility: item.visibility,
        status: item.program_status,

        is_anchor: isAnchor,

        start_date: item.start_date,
        end_date: item.end_date,
      };
    }) || [];

  const columns = getProgramColumns(formatDate, isAdmin);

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
          Program List
        </Text>

        <CustomButton
          title="Add New"
          iconName="add"
          gradient
          onPress={() => handleNavigate()}
        />
      </View>

      {/* FILTER */}
      <FilterBar
        isMoreFilter={false}
        filters={filtersConfig}
        values={filters}
        onChange={(key: any, value: any) => {
          setCurrentPage(1);
          setFilters((prev: any) => ({ ...prev, [key]: value }));
        }}
      />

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
        ) : tableData.length > 0 ? (
          <CustomTable
            columns={columns}
            data={tableData}
            getCustomActions={getCustomActions}
          />
        ) : (
          <Text className="text-center text-gray-500 py-6">
            No programs found
          </Text>
        )}
      </View>

      {/* INVITE MODAL */}
      {modal.type === "invite" && (
        <InviteProgramModal
          visible
          onClose={() => openModal(null)}
          onSubmit={handleSendInvite}
        />
      )}

      {/* DETAILS MODAL */}
      {modal.type === "details" && (
        <ProgramDetailsModal
          id={modal.programId}
          businessId={businessId}
          visible
          onClose={() => openModal(null)}
          formatDate={formatDate}
          handleAdd={(type: any, id: string) =>
            openModal("scheme", id, type === "SCHEMES" ? "schemes" : "campaign")
          }
        />
      )}

      {/* SCHEME MODAL */}
      {modal.type === "scheme" && (
        <ReusableModal visible onClose={() => openModal(null)}>
          <ProgramSchemeModal
            visible
            onClose={() => openModal(null)}
            onSuccess={fetchPrograms}
            mode="create"
            type={modal.schemeType}
            program_id={modal.programId}
          />
        </ReusableModal>
      )}
    </ScrollView>
  );
};

export default AdminView;
