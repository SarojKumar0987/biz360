import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import React from "react";
import { View } from "react-native";
import { getBidsActions } from "./handleRfqtableAction";
import { getBisdColumns } from "./rfqTableColumns";

interface Props {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  data: any[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  handleRfqTableAction: (type: string, row: any) => void;
}

const BidsRequestTable: React.FC<Props> = ({
  currentPage,
  totalPages,
  pageSize,
  data,
  onPageChange,
  onPageSizeChange,
  handleRfqTableAction,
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
            columns={getBisdColumns}
            data={data}
            getCustomActions={(row) =>
              getBidsActions(row, (type: string, row: any) => {
                handleRfqTableAction(type, row);
              })
            }
          />
        ) : (
          <EmptyState message="No RFQ Requested Found" />
        )}
      </View>
    </>
  );
};

export default BidsRequestTable;
