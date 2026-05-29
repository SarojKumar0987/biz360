// components/PreOrderTable.tsx

import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import React from "react";
import { View } from "react-native";
import FilterBar from "../../sales-invoices/components/FilterBar";
import { getPreOrderColumns } from "./PreOrderColumns";
import { getPreOrderActions } from "../services/PreOrderActions";
import { preorderConfig } from "../services/preOrderFilterConfig";

const PreOrderTable = ({
  currentPage,
  totalPages,
  pageSize,
  data,
  onPageChange,
  onPageSizeChange,
  handleAction,
  showMore,
  setShowMore,
  filters,
  setFilters,
}: any) => {
  return (
    <>
      <FilterBar
        isMoreFilter={showMore}
        filters={preorderConfig as any}
        values={filters}
        onChange={(key, value) =>
          setFilters((prev: any) => ({
            ...prev,
            [key]: value,
          }))
        }
      />

      <CustomPagination
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />

      <View className="bg-white rounded-xl border border-gray-200 mt-6">
        {data?.length ? (
          <CustomTable
            columns={getPreOrderColumns}
            data={data}
            getCustomActions={(row: any) =>
              getPreOrderActions(row, handleAction)
            }
          />
        ) : (
          <EmptyState message="No Pre Orders Found" />
        )}
      </View>
    </>
  );
};

export default PreOrderTable;