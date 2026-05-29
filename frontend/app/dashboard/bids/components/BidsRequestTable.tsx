import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import React from "react";
import { View } from "react-native";
import { getBisdColumns } from "./bidsTableColumns";
import { getBidsActions } from "./handleBidstableAction";
import FilterBar from "../../sales-invoices/components/FilterBar";
import { bidsConfig } from "../services/filterBidsConfig";

interface Props {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  data: any[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  handleBidsTableAction: (type: string, row: any) => void;
  filters: any;
  setFilters: (filters: any) => void;
  showMore: boolean;
  setShowMore: (showMore: boolean) => void;
}

const BidsRequestTable: React.FC<Props> = ({
  currentPage,
  totalPages,
  pageSize,
  data,
  onPageChange,
  onPageSizeChange,
  handleBidsTableAction,
  filters,
  setFilters,
  showMore,
  setShowMore
}) => {
  return (
    <>
    {/* ===== SEARCH & FILTER ===== */}
      <FilterBar
        isMoreFilter={showMore}
        filters={bidsConfig}
        values={filters}
        onChange={(key, value) =>
          setFilters((prev: any) => ({ ...prev, [key]: value }))
        }
      />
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
                handleBidsTableAction(type, row);
              })
            }
          />
        ) : (
          <EmptyState message="No Bids Requested Found" />
        )}
      </View>
    </>
  );
};

export default BidsRequestTable;
