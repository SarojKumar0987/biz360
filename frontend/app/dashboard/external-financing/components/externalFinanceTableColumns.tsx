import StatusBadge from "@/components/statusBadge/StatusBadge";
import { formatDateAndTime } from "@/utility/commonMethod";
import React from "react";
import { Text } from "react-native";

export const getExternalFinanceColumns = (loginSource: string) => {
  return [
    { header: "Actions", accessor: "id" },
    {
      header: "Invoice No",
      accessor: "invoice.invoice_number",
      render: (_: any, row: any) => (
        <Text>{row?.invoice?.invoice_number || "-"}</Text>
      ),
    },

    {
      header: "Business Name",
      accessor: "business_name",
    },

    {
      header: "Financed Amount",
      accessor: "financed_amount",
      render: (_: any, row: any) => (
        <Text>₹ {Number(row?.financed_amount || 0).toFixed(2)}</Text>
      ),
    },

    {
      header: "Interest",
      accessor: "interest_rate",
      render: (_: any, row: any) => <Text>{row?.interest_rate || 0}%</Text>,
    },

    {
      header: "Tenure",
      accessor: "tenure_days",
      render: (_: any, row: any) => <Text>{row?.tenure_days || 0} Days</Text>,
    },

    {
      header: "Lender Name",
      accessor: "lender_bank_details.custom_lender_name",
      render: (_: any, row: any) => (
        <Text>{row?.lender_bank_details?.custom_lender_name || "-"}</Text>
      ),
    },

    {
      header: "Due Date",
      accessor: "invoice.due_date",
      render: (_: any, row: any) => {
        return <Text> {formatDateAndTime(row?.invoice?.due_date)}</Text>;
      },
    },

    {
      header: "Total Amount",
      accessor: "invoice.total_amount",
      render: (_: any, row: any) => (
        <Text>₹ {Number(row?.invoice?.total_amount || 0).toFixed(2)}</Text>
      ),
    },

    {
      header: "Action By",
      accessor: "invoice.action_by",
      render: (_: any, row: any) => (
        <StatusBadge
          type={!row?.lender_id && !row?.request_id ? "warning" : "neutral"}
          message={!row?.lender_id && !row?.request_id ? "By User" : "By Admin"}
        />
      ),
    },

    {
      header: "Repayment Status",
      accessor: "repayment_status",
      render: (_: any, row: any) => {
        const status = row?.repayment_status;

        let message = "";
        let badgeType:
          | "success"
          | "info"
          | "warning"
          | "error"
          | "neutral"
          | "default";

        if (status === "requested") {
          badgeType = "warning";
        } else {
          badgeType = "default";
        }

        return <StatusBadge type={badgeType} message={row?.repayment_status} />;
      },
    },
  ];
};
