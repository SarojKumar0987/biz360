import StatusBadge from "@/components/statusBadge/StatusBadge";
import { formatDateAndTime } from "@/utility/commonMethod";

export const getPurchaseOrderColumns = [
  { header: "Actions", accessor: "purchase_order_id" },

  {
    header: "PO Number",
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
    header: "Vendor",
    accessor: "vendor_name",
  },

  {
    header: "Total Amount",
    accessor: "total_amount",
  },

  {
    header: "PO Date",
    accessor: "order_date",
    render: (_: any, row: any) =>
      formatDateAndTime(row.order_date),
  },
];