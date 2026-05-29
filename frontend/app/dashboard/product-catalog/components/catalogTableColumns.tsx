import StatusBadge from "@/components/statusBadge/StatusBadge";
import React from "react";

export const getCatalogColumns = [
  { header: "Actions", accessor: "id" },
  {
    header: "Product Name",
    accessor: "name",
  },
  {
    header: "SKU",
    accessor: "sku",
  },
  {
    header: "Price",
    accessor: "display_price",
    render: (_: any, row: any) => `₹ ${row.display_price || 0}`,
  },
  {
    header: "Stock",
    accessor: "stock_quantity",
    render: (_: any, row: any) => `${row.stock_quantity || 0} pcs`,
  },
  {
    header: "Approval Status",
    accessor: "approval_status",
    render: (_: any, row: any) => (
      <StatusBadge
        type={
          row.approval_status === "approved"
            ? "success"
            : row.approval_status === "pending"
            ? "warning"
            : "error"
        }
        message={row.approval_status ? row.approval_status.toUpperCase() : "PENDING"}
      />
    ),
  },
  {
    header: "Status",
    accessor: "status",
    render: (_: any, row: any) => (
      <StatusBadge
        type={row.status === "active" || row.is_active ? "success" : "error"}
        message={row.status === "active" || row.is_active ? "Active" : "Inactive"}
      />
    ),
  },
];
