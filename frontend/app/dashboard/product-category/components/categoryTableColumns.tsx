import StatusBadge from "@/components/statusBadge/StatusBadge";
import React from "react";

export const getCategoryColumns = [
  { header: "Actions", accessor: "id" },
  {
    header: "Category Name",
    accessor: "category_name",
  },
  {
    header: "Industry",
    accessor: "industry_id",
    render: (_: any, row: any) => row.industry?.industry_name || row.industry_name || row.industry_id || "-",
  },
  {
    header: "Description",
    accessor: "description",
  },
  {
    header: "Sort Order",
    accessor: "sort_order",
  },
  {
    header: "Status",
    accessor: "is_active",
    render: (_: any, row: any) => (
      <StatusBadge
        type={row.is_active ? "success" : "error"}
        message={row.is_active ? "Active" : "Inactive"}
      />
    ),
  },
];
