import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import React from "react";
import { View } from "react-native";
import { getBusinessColumns } from "./businessTableColumns";
import { getBusinessActions } from "./handleBusinessTableAction";

interface Props {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  data: any[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  handleBusinessTableAction: (type: string, row: any) => void;
}

const BusinessRequestTable: React.FC<Props> = ({
  currentPage,
  totalPages,
  pageSize,
  data,
  onPageChange,
  onPageSizeChange,
  handleBusinessTableAction,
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
            columns={getBusinessColumns}
            data={data}
            getCustomActions={(row) =>
              getBusinessActions(row, (type: string, row: any) => {
                handleBusinessTableAction(type, row);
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

export default BusinessRequestTable;
