import StatusBadge from "@/components/statusBadge/StatusBadge";
import React from "react";

export const getSubcategoryColumns = [
  { header: "Actions", accessor: "id" },
  {
    header: "Subcategory Name",
    accessor: "subcategory_name",
  },
  {
    header: "Category",
    accessor: "category_id",
    render: (_: any, row: any) =>
      row.category?.category_name ||
      row.category_name ||
      row.category_id ||
      "-",
  },
  {
    header: "Industry",
    accessor: "industry_id",
    render: (_: any, row: any) =>
      row.industry?.industry_name ||
      row.industry_name ||
      row.industry_id ||
      "-",
  },
  {
    header: "Description",
    accessor: "description",
    render: (_: any, row: any) =>
      row.description.slice(0, 45) + (row.description.length > 45 ? "..." : ""),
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
