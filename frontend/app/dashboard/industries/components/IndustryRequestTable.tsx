import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import React from "react";
import { View } from "react-native";
import { getIndustryTableAction } from "./industryTableAction";
import { getIndustrydColumns } from "./industryTableColumns";

interface Props {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  data: any[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  handleIndustryTableAction: (type: string, row: any) => void;
}

const IndustryRequestTable: React.FC<Props> = ({
  currentPage,
  totalPages,
  pageSize,
  data,
  onPageChange,
  onPageSizeChange,
  handleIndustryTableAction,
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
            columns={getIndustrydColumns}
            data={data}
            getCustomActions={(row) =>
              getIndustryTableAction(row, (type: string, row: any) => {
                handleIndustryTableAction(type, row);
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

export default IndustryRequestTable;
