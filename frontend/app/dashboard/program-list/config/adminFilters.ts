import { PROGRAM_TYPE_OPTIONS } from "@/utility/siteConfig";

export const filtersConfig: any = [
  { key: "search", label: "Search Program", type: "search" },
  {
    key: "program_type",
    label: "Program Type",
    type: "select",
    options: PROGRAM_TYPE_OPTIONS,
  },
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Active", value: "ACTIVE" },
      { label: "Inactive", value: "INACTIVE" },
    ],
  },
  {
    key: "fromDate",
    label: "Start Date From",
    type: "dateRange",
  },
  {
    key: "toDate",
    label: "Start Date To",
    type: "dateRange",
  },
];
