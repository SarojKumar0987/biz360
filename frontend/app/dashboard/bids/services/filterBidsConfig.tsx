import { FilterOption } from "../../sales-invoices/components/FilterBar";


export const bidsConfig: FilterOption[] = [
    {
        key: "search",
        label: "Quotation / Party Name",
        type: "search",
    },
    {
        key: "status",
        label: "Quotation Status",
        type: "select",
        options: [
            { label: "Draft", value: "DRAFT" },
            { label: "Published", value: "PUBLISHED" },
            { label: "Sent", value: "SENT" },
            { label: "Negotiate", value: "NEGOTIATE" },
        ],
    },
    {
        key: "business_id",
        label: "Seller Business",
        type: "search", 
        // ideally dropdown if you have seller list
    },
    {
        key: "date_range",
        label: "Quotation Date",
        type: "dateRange",
    },
    {
        key: "amount_range",
        label: "Total Amount",
        type: "search", 
        // map to min_amount & max_amount
    },
    {
        key: "is_locked",
        label: "Locked Status",
        type: "select",
        options: [
            { label: "Locked", value: true },
            { label: "Unlocked", value: false },
        ],
    },
    {
        key: "sort_by",
        label: "Sort By",
        type: "select",
        options: [
            { label: "Created Date", value: "created_at" },
            { label: "Quotation Date", value: "quotation_date" },
            { label: "Valid Until", value: "valid_until" },
            { label: "Total Amount", value: "total_amount" },
            { label: "Quotation Number", value: "quotation_number" },
            { label: "Status", value: "current_status" }, // ✅ correct field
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