import StatusBadge from "@/components/statusBadge/StatusBadge";
import { formatDateAndTime } from "@/utility/commonMethod";
import React from "react";
export const getBisdColumns = [
  { header: "Actions", accessor: "id" },
  // {
  //   header: "Request ID",
  //   accessor: "request_id",
  // },
  {
    header: "Invoice No.",
    accessor: "invoice_id",
    render: (_: any, row: any) => row.sales_invoice?.invoice_number || "-",
  },
  {
    header: "Request",
    accessor: "request_direction",
    render: (_: any, row: any) => (
      <StatusBadge
        status={row?.isSellerBusiness ? "SEND" : "RECEIVED"}
        message={row?.isSellerBusiness ? "Sent" : "Received"}
      />
    ),
  },
  {
    header: "Request Status",
    accessor: "request_status",
    render: (_: any, row: any) => (
      <StatusBadge status={row.request_status} message={row.request_status} />
    ),
  },
  // {
  //   header: "Request Type",
  //   accessor: "request_type",
  //   render: (_: any, row: any) => (
  //     <StatusBadge
  //       status={row.request_type}
  //       message={row.request_type === "manual" ? "Manual" : "Link"}
  //     />
  //   ),
  // },
  {
    header: "Total Amount",
    accessor: "due_amount",
    render: (_: any, row: any) => `₹ ${row.sales_invoice?.total_amount || "0"}`,
  },
  {
    header: "Due Amount",
    accessor: "due_amount",
    render: (_: any, row: any) => `₹ ${row?.due_amount || "0"}`,
  },

  {
    header: "Request Amount",
    accessor: "request_amount",
    render: (_: any, row: any) => `₹ ${row?.request_amount || "0"}`,
  },
  {
    header: "Request Mode",
    accessor: "request_mode",
  },
  {
    header: "Next Due Date",
    accessor: "next_due_date",
    render: (_: any, row: any) => formatDateAndTime(row?.next_due_date),
  },
  {
    header: "UPI ID",
    accessor: "upi_id",
  },
  {
    header: "Payment Status",
    accessor: "payment_status",
    render: (_: any, row: any) => (
      <StatusBadge
        status={row.payment_status === "not_paid" ? "UNPAID" : "PAID"}
        message={row.payment_status === "not_paid" ? "NOT PAID" : "PAID"}
      />
    ),
  },
  {
    header: "Remarks",
    accessor: "remarks",
  },
];
