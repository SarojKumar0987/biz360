import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import React from "react";
import { View } from "react-native";
import { getBusinessActions } from "./handleInternalFinanceAction";
import { getInternalFinanceColumns } from "./internalFinanceTableColumns";

interface Props {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  data: any[];
  loginSource: string;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  handleInternalFinanceAction: (type: string, row: any) => void;
}

const InternalFinanceRequestTable: React.FC<Props> = ({
  currentPage,
  totalPages,
  pageSize,
  data,
  onPageChange,
  onPageSizeChange,
  handleInternalFinanceAction,
  loginSource,
}) => {
  return (
    <>
      <CustomPagination
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={(size: any) => {
          onPageSizeChange(size);
        }}
      />

      <View className="bg-white rounded-xl border border-gray-200 mt-6">
        {data?.length !== 0 ? (
          <CustomTable
            enableTooltip={false}
            columns={getInternalFinanceColumns(loginSource)}
            data={data}
            getCustomActions={(row) =>
              getBusinessActions(row, loginSource, (type: string, row: any) => {
                handleInternalFinanceAction(type, row);
              })
            }
          />
        ) : (
          <EmptyState message="No Internal Financing Requested Found" />
        )}
      </View>
    </>
  );
};

export default InternalFinanceRequestTable;
