import StatusBadge from "@/components/statusBadge/StatusBadge";
import { formatDateAndTime } from "@/utility/commonMethod";
import React from "react";

export const paymentHistoryColumns = [
  {
    header: "Actions",
    accessor: "payment_id",
  },
  // {
  //   header: "Payment ID",
  //   accessor: "payment_id",
  // },
  {
    header: "Invoice No.",
    accessor: "sales_invoice_number",
  },
  {
    header: "Payment Status",
    accessor: "payment_status",
    render: (_: any, row: any) => (
      <StatusBadge status={row.payment_status} message={row.payment_status} />
    ),
  },
  // {
  //   header: "Received Status",
  //   accessor: "received_status",
  //   render: (_: any, row: any) => (
  //     <StatusBadge status={row.received_status} message={row.received_status} />
  //   ),
  // },
  // {
  //   header: "Purchase Invoice",
  //   accessor: "purchase_invoice_id",
  // },
  {
    header: "Payee Type",
    accessor: "payee_type",
  },
  {
    header: "Amount",
    accessor: "amount",
    render: (_: any, row: any) => `₹ ${row.amount}`,
  },
  {
    header: "Payment Mode",
    accessor: "payment_mode",
  },
  {
    header: "Transaction Ref",
    accessor: "transaction_reference",
  },
  {
    header: "Payment Date",
    accessor: "payment_date",
    render: (_: any, row: any) => formatDateAndTime(row.payment_date),
  },
  {
    header: "Proof Type",
    accessor: "proof_type",
  },
  {
    header: "Uploaded By",
    accessor: "proof_uploaded_by",
  },

  {
    header: "Remarks",
    accessor: "remarks",
  },
];

export const paymentsMockData = [
  {
    payment_id: "PAY-001",
    sales_invoice_id: "INV-1001",
    purchase_invoice_id: null,
    payee_type: "BUYER",
    amount: "5000.00",
    payment_mode: "MANUAL",
    received_status: "CONFIRMED",
    payment_status: "SUCCESS",
    transaction_reference: "TXN123456",
    payment_date: "18 Mar 2026",
    proof_type: "IMAGE",
    proof_uploaded_by: "BUYER",
    remarks: "Payment received via bank transfer",
  },
  {
    payment_id: "PAY-002",
    sales_invoice_id: "INV-1002",
    purchase_invoice_id: null,
    payee_type: "SELLER",
    amount: "3000.00",
    payment_mode: "DIGITAL",
    received_status: "RECEIVED",

    payment_status: "PENDING",
    transaction_reference: "UPI998877",
    payment_date: "19 Mar 2026",
    proof_type: "PDF",
    proof_uploaded_by: "SELLER",
    remarks: "UPI payment initiated",
  },
];
