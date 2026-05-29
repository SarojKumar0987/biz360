import { FilterOption } from "../../sales-invoices/components/FilterBar";

export const filtersConfig: FilterOption[] = [
    {
        key: "quotation_number",
        label: "Quotation Number",
        type: "search",
    },
    {
        key: "customer_name",
        label: "Customer Name",
        type: "search",
    },
    {
        key: "current_status",
        label: "Quotation Status",
        type: "select",
        options: [
            { label: "Draft", value: "DRAFT" },
            { label: "published", value: "PUBLISHED" },
            { label: "Sent", value: "SENT" },
            { label: "Negotiate", value: "NEGOTIATE" },
        ],
    },
    {
        key: "quotation_source",
        label: "Quotation Source",
        type: "select",
        options: [{ label: "Platform", value: "PLATFORM" }],
    },
    {
        key: "quotation_date",
        label: "Quotation Date",
        type: "dateRange",
    },
    {
        key: "valid_until",
        label: "Valid Until",
        type: "dateRange",
    },
];
