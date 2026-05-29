import StatusBadge from "@/components/statusBadge/StatusBadge";
import { formatDateAndTime } from "@/utility/commonMethod";
export const invoiceLifeCycleColumns = () => {
  const columns = [];

  columns.push(
    {
      header: "Date & Time",
      accessor: "item_name",
      render: (_: any, row: any) => formatDateAndTime(row?.created_at || "N/A"),
    },
    {
      header: "Satus",
      accessor: "status_tag",
      render: (_: any, row: any) => (
        <StatusBadge status={row?.status_tag} message={row?.status_tag} />
      ),
    },
    {
      header: "Action By",
      accessor: "action_by",
    },
    {
      header: "Remarks",
      accessor: "remarks",
    },
    // {
    //   header: "Additional Info",
    //   accessor: "discount_calc",
    //   render: (_: any, row: any) => {
    //     return `${row?.metadata?.program_code ?? "-"} \n ₹ ${row?.metadata?.total_amount ?? "-"}-/`;
    //   },
    // },
  );
  return columns;
};
