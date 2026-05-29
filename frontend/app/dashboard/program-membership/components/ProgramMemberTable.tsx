import CustomTable from "@/components/custom/CustomTable";
import React from "react";
import { ActivityIndicator, Text, View } from "react-native";

type ProgramMemberTableProps = {
  loading: boolean;
  filters: Record<string, any>;
  tableData: any[];
  columns: any[];
  getCustomActions: (row: any) => any[];
  isTablet: boolean;
};

const ProgramMemberTable = ({
  loading,
  filters,
  tableData,
  columns,
  getCustomActions,
  isTablet,
}: ProgramMemberTableProps) => {
  return (
    <View
      className={`bg-white rounded-xl shadow-sm border border-gray-200 ${
        isTablet ? "p-6 mt-6" : "p-4 mt-4"
      }`}
    >
      {loading ? (
        <ActivityIndicator size="large" color="#3b82f6" />
      ) : filters.program_id ? (
        tableData.length > 0 ? (
          <CustomTable
            columns={columns}
            data={tableData}
            getCustomActions={getCustomActions}
          />
        ) : (
          <Text className="text-center text-gray-500 py-6">
            No members found
          </Text>
        )
      ) : (
        <Text className="text-center text-gray-500 py-6">
          Please select program filters
        </Text>
      )}
    </View>
  );
};

export default ProgramMemberTable;
