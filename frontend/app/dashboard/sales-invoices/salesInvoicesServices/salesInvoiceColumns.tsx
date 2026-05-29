import StatusBadge from "@/components/statusBadge/StatusBadge";
import React from "react";

import { formatDateAndTime } from "@/utility/commonMethod";
import { Image, Text, View } from "react-native";
import { getOverdueMeta } from "./overdueInvoice";

export const getSalesInvoiceColumns = () => [
  {
    header: "Actions",
    accessor: "id",
  },
  {
    header: "Customer",
    accessor: "buyer_info",
    wrap: true,
    render: (_: any, row: any) => row?.buyer_info?.customer_name || "N/A",
  },

  {
    header: "Source",
    accessor: "source_logo",
    wrap: true,
    render: (_: any, row: any) => {
      return (
        <View className="flex-row items-center gap-2">
          <Image
            source={require("@/assets/images/bharat-connect/bharat-connect-logo.png")}
            style={{ width: 24, height: 24 }}
            resizeMode="contain"
          />
          {/* <Text className="text-gray-800 font-medium">Bharat Connect</Text> */}
        </View>
      );
    },
  },
  {
    header: "Payment Status",
    accessor: "payment_status",
    render: (_: any, row: any) => {
      const overdueMeta = getOverdueMeta(row);

      if (overdueMeta.isOverdue) {
        return (
          <View>
            <StatusBadge status="OVERDUE" message="OVERDUE" />

            <Text
              style={{
                textAlign: "center",
                fontSize: 10,
                color: "#FF4D4F",
                marginTop: 2,
              }}
            >
              Overdue by {overdueMeta.overdueDays} days
            </Text>

            <Text
              style={{
                textAlign: "center",
                fontSize: 10,
                color: "#A8071A",
              }}
            >
              Since {formatDateAndTime(overdueMeta.overdueSince!.toISOString())}
            </Text>
          </View>
        );
      }

      return (
        <StatusBadge status={row.payment_status} message={row.payment_status} />
      );
    },
  },
  {
    header: "Due Date",
    accessor: "due_date",
    render: (_: any, row: any) => formatDateAndTime(row?.due_date),
  },
  {
    header: "Invoice Date",
    accessor: "invoice_date",
    render: (_: any, row: any) => formatDateAndTime(row?.invoice_date || "N/A"),
  },
  { header: "Invoice No.", accessor: "invoice_number" },
  // { header: "Program Number", accessor: "program_reference_no" },
  {
    header: "Status",
    accessor: "current_status",
    render: (_: any, row: any) => {
      const status = row?.current_status;

      let message = "";
      let badgeType:
        | "success"
        | "info"
        | "warning"
        | "error"
        | "neutral"
        | "default";

      if (
        status === "CLOSED" ||
        status === "PARTIALLY_PAID" ||
        status === "PAID"
      ) {
        badgeType = "success";
      } else if (status === "PAYMENT_REQUESTED_CANCELLED") {
        badgeType = "error";
        message = "PR_CANCELLED";
      } else if (status === "REJECTED") {
        badgeType = "error";
      } else if (status === "PAYMENT_REQUESTED") {
        badgeType = "warning";
      } else {
        badgeType = "default";
        message = status;
      }

      return (
        <StatusBadge type={badgeType || status} message={message || status} />
      );
      // <StatusBadge status={row.current_status} message={row.current_status} />
    },
  },
  {
    header: "Invoice Type",
    accessor: "invoice_type",
    render: (_: any, row: any) => (
      <StatusBadge status={row.invoice_type} message={row.invoice_type} />
    ),
  },

  {
    header: "Financing Status",
    accessor: "financing_status",
    render: (_: any, row: any) => {
      const status = row?.financing_status;

      let message = "";
      let badgeType:
        | "success"
        | "info"
        | "warning"
        | "error"
        | "neutral"
        | "default";

      if (status === "APPROVED") {
        badgeType = "success";
      } else if (status === "REJECTED") {
        badgeType = "error";
      } else if (status === "REQUESTED") {
        badgeType = "warning";
      } else {
        badgeType = "default";
      }
      if (status) {
        return (
          <StatusBadge
            type={badgeType}
            message={row?.financing_status || "No Status"}
          />
        );
      } else {
        return <Text>{row?.financing_status || "--"}</Text>;
      }
    },
  },
  {
    header: "GSTIN",
    accessor: "gstin",
    wrap: true,
    render: (_: any, row: any) => row?.buyer_info?.gstin || "N/A",
  },

  { header: "Place of Supply", accessor: "place_of_supply" },

  { header: "Program No.", accessor: "program_reference_no" },
  { header: "Source", accessor: "invoice_source" },
];
