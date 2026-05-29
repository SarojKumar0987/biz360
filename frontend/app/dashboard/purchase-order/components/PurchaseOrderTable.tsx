import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import React from "react";
import { View } from "react-native";
import { getPurchaseOrderActions } from "./handlePurchaseOrderActions";
import { getPurchaseOrderColumns } from "./PurchaseOrderColumns";
import FilterBar from "../../sales-invoices/components/FilterBar";
import { purchaseOrderConfig } from "../services/filterPurchaseOrderConfig";

const PurchaseOrderTable = ({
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
    {/* ===== SEARCH & FILTER ===== */}
          <FilterBar
            isMoreFilter={showMore}
            filters={purchaseOrderConfig}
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
        onPageSizeChange={onPageSizeChange}
      />

      <View className="bg-white rounded-xl border border-gray-200 mt-6">
        {data?.length ? (
          <CustomTable
            columns={getPurchaseOrderColumns}
            data={data}
            getCustomActions={(row: any) =>
              getPurchaseOrderActions(row, handleAction)
            }
          />
        ) : (
          <EmptyState message="No Purchase Orders Found" />
        )}
      </View>
    </>
  );
};

export default PurchaseOrderTable;