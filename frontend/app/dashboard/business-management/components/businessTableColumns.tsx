import StatusBadge from "@/components/statusBadge/StatusBadge";
import { Phone } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";
export const getBusinessColumns = [
  { header: "Actions", accessor: "id" },
  // {
  //   header: "Request ID",
  //   accessor: "request_id",
  // },s
  {
    header: "Business name",
    accessor: "business_name",
  },
  {
    header: "GST",
    accessor: "gstin",
  },
  {
    header: "Onboarded",
    accessor: "onboarded_as",
  },
  {
    header: "Email",
    accessor: "primary_email",
    // render: (_: any, row: any) => (
    //   <View className="flex-row  gap-2">
    //     {<Mail size={18} color="#1f2937" />}
    //     <Text>{row?.primary_email || "-"}</Text>
    //   </View>
    // ),
  },
  {
    header: "Mobile Number",
    accessor: "bank_linked_mobile",
    render: (_: any, row: any) => (
      <View className="flex-row  gap-2">
        {<Phone size={16} color="#1f2937" />}
        <Text>{row?.bank_linked_mobile || "-"}</Text>
      </View>
    ),
  },

  {
    header: "Business status",
    accessor: "verified_status",
    render: (_: any, row: any) => (
      <StatusBadge
        status={row?.verified ? "PAID" : "UNPAID"}
        message={row?.verified ? "Verified" : "Unverified"}
      />
    ),
  },

  {
    header: "Profile status",
    accessor: "profile_status",
    render: (_: any, row: any) => (
      <StatusBadge
        status={row?.profile_status == "active" ? "PAID" : "UNPAID"}
        message={row?.profile_status}
      />
    ),
  },
];
