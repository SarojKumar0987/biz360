import StatusBadge from "@/components/statusBadge/StatusBadge";
import { formatDateAndTime } from "@/utility/commonMethod";

export const getJoinProgramsColumns = [
  { header: "Actions", accessor: "id" },
  {
    header: "Business Name",
    accessor: "business_name",
  },
  {
    header: "Program Name",
    accessor: "program_name",
  },

  {
    header: "Program Code",
    accessor: "program_code",
  },
  {
    header: "Joined At",
    accessor: "due_amount",
    render: (_: any, row: any) => ` ${formatDateAndTime(row.joined_at)}`,
  },
  // {
  //   header: "Total Amount",
  //   accessor: "due_amount",
  //   render: (_: any, row: any) => `₹ ${row.sales_invoice?.total_amount || "0"}`,
  // },
  // {
  //   header: "Due Amount",
  //   accessor: "due_amount",
  //   render: (_: any, row: any) => `₹ ${row?.due_amount || "0"}`,
  // },

  {
    header: " Status",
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
];
