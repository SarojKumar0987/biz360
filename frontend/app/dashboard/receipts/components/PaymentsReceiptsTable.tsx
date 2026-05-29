import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import React from "react";
import { View } from "react-native";
import { ReceiptsColumns } from "./PaymentsRequestColumns";
import { paymentsReceiptsActions } from "./handelReceiptsActions";

interface Props {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  data: any[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  paymentsReceiptsTableAction: (type: string, row: any) => void;
}

const PaymentsRequestTable: React.FC<Props> = ({
  currentPage,
  totalPages,
  pageSize,
  data,
  onPageChange,
  onPageSizeChange,
  paymentsReceiptsTableAction,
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
            columns={ReceiptsColumns as any}
            data={data}
            getCustomActions={(row) =>
              paymentsReceiptsActions(row, (type: string, row: any) => {
                paymentsReceiptsTableAction(type, row);
              })
            }
          />
        ) : (
          <EmptyState message="No Records Found. Please click on" />
        )}
      </View>
    </>
  );
};

export default PaymentsRequestTable;
