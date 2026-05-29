import { FilterOption } from "./FilterBar";

export const filtersConfig: FilterOption[] = [
  { key: "search", label: "Search Invoice", type: "search" },
  {
    key: "invoice_status",
    label: "Invoice Status",
    type: "select",
    options: [
      { label: "Draft", value: "DRAFT" },
      { label: "published", value: "PUBLISHED" },
      // { label: "Rejected", value: "REJECTED" },
    ],
  },
  {
    key: "payment_status",
    label: "Payment Status",
    type: "select",
    options: [
      { label: "Pending", value: "PENDING" },
      { label: "Paid", value: "PAID" },
      { label: "Unpaid", value: "UNPAID" },
    ],
  },

  {
    key: "program",
    label: "Program",
    type: "select",
    options: [{ label: "All", value: "all" }],
  },
  {
    key: "invoice_type",
    label: "Invoice Type",
    type: "select",
     options: [
      { label: "Draft", value: "DRAFT" },
      { label: "Standard", value: "STANDARD" },
      // { label: "Rejected", value: "REJECTED" },
    ],
  },
  {
    key: "invoiceSource",
    label: "Invoice Source",
    type: "select",
    options: [{ label: "All", value: "all" }],
  },
  {
    key: "financingStatus",
    label: "Financing Status",
    type: "select",
    options: [{ label: "All", value: "all" }],
  },
  {
    key: "overdue",
    label: "Overdue",
    type: "select",
    options: [{ label: "All", value: "all" }],
  },
  {
    key: "from_date",
    label: "Date From",
    type: "dateRange",
  },
  {
    key: "to_date",
    label: "Date To",
    type: "dateRange",
  },
  {
    key: "amountFrom",
    label: "Amount From",
    type: "select",
    options: [{ label: "All", value: "all" }],
  },
  {
    key: "amountTo",
    label: "Amount To",
    type: "select",
    options: [{ label: "All", value: "all" }],
  },
  { key: "dueFromDate", label: "Due From Date", type: "dateRange" },
  { key: "dueToDate", label: "Due To Date", type: "dateRange" },
  {
    key: "quotation_number",
    label: "Quotation Number",
    type: "search",
  },
];
