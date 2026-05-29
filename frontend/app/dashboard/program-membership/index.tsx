import React, { useCallback, useMemo } from "react";
import { ScrollView, Text, View } from "react-native";

import FilterBar from "@/app/dashboard/sales-invoices/components/FilterBar";
import CustomPagination from "@/components/custom/CustomPagination";
import { PROGRAM_TYPE_OPTIONS } from "@/utility/siteConfig";

import RejectReasonModal from "../purchase-invoice/RejectReasonModal";
import ProgramMemberTable from "./components/ProgramMemberTable";
import { useProgramMembership } from "./hooks/useProgramMembership";
import { getActions } from "./services/getActions";
import { getColumns } from "./services/getColumns";

const ProgramMemberList = () => {
  const {
    isTablet,
    filters,
    setFilters,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    programOptions,
    pagination,
    loading,
    tableData,
    formatDate,
    approveProgramMembership,
    openReasonModal,
    setOpenReasonModal,
    actionType,
    handleReasonSubmit,
    setSelectedMembershipId,
    setTableRowData,
    setActionType,
  } = useProgramMembership();

  const columns = useMemo(() => getColumns(formatDate), []);

  const getCustomActions = useCallback(
    (row: any) =>
      getActions({
        row,
        approveProgramMembership,
        setSelectedMembershipId,
        setTableRowData,
        setActionType,
        setOpenReasonModal,
      }),
    [],
  );

  return (
    <ScrollView className="flex-1">
      <View className="mb-6">
        <Text className="text-2xl font-semibold text-gray-900">
          Program Member
        </Text>
      </View>

      <FilterBar
        isMoreFilter={false}
        filters={[
          {
            key: "program_type",
            label: "Program Type",
            type: "select",
            options: PROGRAM_TYPE_OPTIONS,
          },
          {
            key: "program_id",
            label: "Program Name",
            type: "single_select",
            options: programOptions,
          },
        ]}
        values={filters}
        onChange={(key: any, value: any) => {
          setFilters((prev: any) => {
            if (key === "program_type") {
              return { ...prev, program_type: value, program_id: undefined };
            }
            return { ...prev, [key]: value };
          });
          setCurrentPage(1);
        }}
      />

      {filters.program_id && (
        <CustomPagination
          currentPage={pagination?.current_page || 1}
          totalPages={pagination?.last_page || 1}
          pageSize={pagination?.per_page || 10}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      )}

      <ProgramMemberTable
        loading={loading}
        filters={filters}
        tableData={tableData}
        columns={columns}
        getCustomActions={getCustomActions}
        isTablet={isTablet}
      />

      <RejectReasonModal
        visible={openReasonModal}
        onClose={() => setOpenReasonModal(false)}
        onSubmit={handleReasonSubmit}
        action={actionType}
      />
    </ScrollView>
  );
};

export default ProgramMemberList;
