import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import React from "react";
import { View } from "react-native";
import { columns } from "./PaymentsRequestColumns";
import { getPaymentsActions } from "./handelPaymentsActions";

interface Props {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  data: any[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  handlePaymentsTableAction: (type: string, row: any) => void;
}

const PaymentsRequestTable: React.FC<Props> = ({
  currentPage,
  totalPages,
  pageSize,
  data,
  onPageChange,
  onPageSizeChange,
  handlePaymentsTableAction,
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
            columns={columns as any}
            data={data}
            getCustomActions={(row) =>
              getPaymentsActions(row, (type: string, row: any) => {
                handlePaymentsTableAction(type, row);
              })
            }
          />
        ) : (
          <EmptyState message="No Payment Requested Found" />
        )}
      </View>
    </>
  );
};

export default PaymentsRequestTable;
