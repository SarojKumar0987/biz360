import { FilterOption } from "../../sales-invoices/components/FilterBar";


export const purchaseOrderConfig: FilterOption[] = [
    {
        key: "search",
        label: "PO Number / Status",
        type: "search",
    },
    {
        key: "status",
        label: "Purchase Order Status",
        type: "select",
        options: [
            { label: "Draft", value: "DRAFT" },
            { label: "Received", value: "RECEIVED" },
            { label: "Cancelled", value: "CANCELLED" },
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