import StatusBadge from "@/components/statusBadge/StatusBadge";
import React from "react";
export const getIndustrydColumns = [
  { header: "Actions", accessor: "id" },
  // {
  //   header: "",
  //   accessor: "banner_image",
  //   render: (_: any, row: any) => {
  //     const imageUri = typeof row?.icon === "string" ? row.icon : "";

  //     return (
  //       <View className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden items-center justify-center">
  //         {imageUri ? (
  //           <Image
  //             source={{ uri: imageUri }}
  //             className="w-full h-full"
  //             resizeMode="cover"
  //           />
  //         ) : (
  //           <Text className="text-xs text-gray-500">N/A</Text>
  //         )}
  //       </View>
  //     );
  //   },
  // },
  {
    header: "Industry Name",
    accessor: "industry_name",
  },

  {
    header: "Slug",
    accessor: "slug",
  },
  {
    header: "Description",
    accessor: "description",
  },
  {
    header: "Sort Order",
    accessor: "sort_order",
  },
  {
    header: "Status",
    accessor: "is_active",
    render: (_: any, row: any) => (
      <StatusBadge
        type={row.is_active ? "success" : "error"}
        message={row.is_active ? "Active" : "Inactive"}
      />
    ),
  },
];
