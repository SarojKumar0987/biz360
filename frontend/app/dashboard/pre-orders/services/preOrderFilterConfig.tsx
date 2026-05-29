import { FilterOption } from "../../sales-invoices/components/FilterBar";

export const preorderConfig: FilterOption[] = [
    {
    key: "search",
    label: "Search",
    type: "search",
    placeholder: "Search Pre Orders",
  },
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Sent To Seller", value: "SENT_TO_SELLER" },
      { label: "Accepted", value: "RECEIVED" },
      { label: "Rejected", value: "REJECTED" },
    ],
  },
  {
    key: "date_range",
    label: "Created Date",
    type: "dateRange",
    // You will map this to date_from & date_to in API
  },
  {
    key: "amount_range",
    label: "Total Amount",
    type: "search",
    // You will map this to min_amount & max_amount
  },
  {
    key: "sort_by",
    label: "Sort By",
    type: "select",
    options: [
      { label: "Created Date", value: "created_at" },
      { label: "Total Amount", value: "total_amount" },
      { label: "PO Number", value: "purchase_order_number" },
      { label: "Status", value: "status" },
    ],
  },
  {
    key: "sort_dir",
    label: "Sort Direction",
    type: "select",
    options: [
      { label: "Descending", value: "desc" },
      { label: "Ascending", value: "asc" },
    ],
  },
];