import { Text } from "react-native";

export const getColumns = (formatDate: any) => [
  { header: "Actions", accessor: "id" },
  { header: "Business", accessor: "business_name" },
  { header: "Program Name", accessor: "program_name" },
  { header: "Role", accessor: "role" },
  {
    header: "Status",
    accessor: "status",
    render: (value: string) => (
      <Text
        className={`font-medium ${value === "ACTIVE" ? "text-green-600" : "text-yellow-600"}`}
      >
        {value}
      </Text>
    ),
  },
  {
    header: "Joined At",
    accessor: "joined_at",
    render: (_: any, row: any) => formatDate(row.joined_at),
  },
];
