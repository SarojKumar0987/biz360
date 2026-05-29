import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import React from "react";
import { View } from "react-native";
import { getCatalogTableAction } from "./catalogTableAction";
import { getCatalogColumns } from "./catalogTableColumns";

interface Props {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  data: any[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  handleCatalogTableAction: (type: string, row: any) => void;
}

const CatalogRequestTable: React.FC<Props> = ({
  currentPage,
  totalPages,
  pageSize,
  data,
  onPageChange,
  onPageSizeChange,
  handleCatalogTableAction,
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
            columns={getCatalogColumns}
            data={data}
            getCustomActions={(row) =>
              getCatalogTableAction(row, (type: string, row: any) => {
                handleCatalogTableAction(type, row);
              })
            }
          />
        ) : (
          <EmptyState message="No Data Found" />
        )}
      </View>
    </>
  );
};

export default CatalogRequestTable;
