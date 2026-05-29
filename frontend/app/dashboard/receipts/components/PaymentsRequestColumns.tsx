import { formatDateAndTime } from "@/utility/commonMethod";
import { Image, View } from "react-native";

export const ReceiptsColumns = [
  {
    header: "Actions",
    accessor: "receipt_id",
  },
  {
    header: "Receipt Number",
    accessor: "receipt_number",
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
  // {
  //   header: "Sales Invoice",
  //   accessor: "sales_invoice_id",
  // },
  // {
  //   header: "Buyer Business",
  //   accessor: "buyer_business_id",
  // },
  // {
  //   header: "Seller Business",
  //   accessor: "seller_business_id",
  // },
  // {
  //   header: "Payment ID",
  //   accessor: "payment_id",
  // },
  {
    header: "Receipt Amount",
    accessor: "receipt_amount",
    render: (_: any, row: any) => `₹ ${row.receipt_amount}`,
  },
  {
    header: "Receipt Date",
    accessor: "receipt_date",
    render: (_: any, row: any) => formatDateAndTime(row.receipt_date),
  },
  // {
  //   header: "Sent To Buyer",
  //   accessor: "sent_to_buyer",
  //   render: (_: any, row: any) => (
  //     <StatusBadge
  //       status={row.sent_to_buyer ? ("SUCCESS" as any) : ("PENDING" as any)}
  //       message={row.sent_to_buyer ? "Sent" : "Not Sent"}
  //     />
  //   ),
  // },
  {
    header: "Remarks",
    accessor: "remarks",
  },
];
