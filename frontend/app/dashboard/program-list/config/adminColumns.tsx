// config/columns.tsx

import StatusBadge from "@/components/statusBadge/StatusBadge";
import { Text } from "react-native";

export const getProgramColumns = (formatDate: any, isAdmin: any) => [
  { header: "Actions", accessor: "id" },
  { header: "Program Code", accessor: "program_code" },
  { header: "Program Name", accessor: "program_name" },
  { header: "Type", accessor: "program_type" },
  ...(!isAdmin
    ? [
        {
          header: "Anchor",
          accessor: "is_anchor",
          render: (value: any) => {
            if (value === null || value === undefined || value === "") {
              return <Text className="text-gray-400">--</Text>;
            }

            return (
              <Text className={value ? "text-green-600" : "text-gray-500"}>
                {value ? "Yes" : "No"}
              </Text>
            );
          },
        },
      ]
    : []),

  {
    header: "Visibility",
    accessor: "visibility",
    render: (_: any, row: any) => {
      const status = row?.visibility;

      let message = "";
      let badgeType:
        | "success"
        | "info"
        | "warning"
        | "error"
        | "neutral"
        | "default";

      if (status === "PUBLIC") {
        badgeType = "success";
      } else if (status === "PENDING") {
        badgeType = "warning";
      } else {
        badgeType = "default";
      }
      return <StatusBadge type={badgeType} message={row.visibility} />;
    },
  },
  {
    header: "Status",
    accessor: "status",
    render: (_: any, row: any) => {
      const status = row?.status;

      let message = "";
      let badgeType:
        | "success"
        | "info"
        | "warning"
        | "error"
        | "neutral"
        | "default";

      if (status === "ACTIVE") {
        badgeType = "success";
      } else if (status === "PENDING") {
        badgeType = "warning";
      } else {
        badgeType = "default";
      }
      return <StatusBadge type={badgeType} message={row.status} />;
    },
  },
  {
    header: "Start Date",
    accessor: "start_date",
    render: (_: any, row: any) => formatDate(row.start_date),
  },
  {
    header: "End Date",
    accessor: "end_date",
    render: (_: any, row: any) => formatDate(row.end_date),
  },
];
