// components/PreOrderColumns.tsx

import StatusBadge from "@/components/statusBadge/StatusBadge";
import { formatDateAndTime } from "@/utility/commonMethod";

export const getPreOrderColumns = [
  {
    header: "Actions",
    accessor: "purchase_order_id",
  },

  {
    header: "Pre Order Number",
    accessor: "purchase_order_number",
  },

  {
    header: "Status",
    accessor: "status",
    render: (_: any, row: any) => (
      <StatusBadge status={row.status} message={row.status} />
    ),
  },

  {
    header: "Customer",
    accessor: "vendor_name",
  },

  {
    header: "Total Amount",
    accessor: "total_amount",
  },

  {
    header: "Pre Order Date",
    accessor: "order_date",
    render: (_: any, row: any) =>
      formatDateAndTime(row.order_date),
  },
];