import CustomTable from "@/components/custom/CustomTable";
import { Text, View } from "react-native";
import { invoiceLifeCycleColumns } from "./InvoiceLifeCycleColumns";

interface Props {
  invoiceLifeCycleData: any[];
  invoiceNumber?: any;
  type?: any;
}

export default function InvoiceLifeCycleTable({ invoiceLifeCycleData, invoiceNumber, type }: Props) {
  const columns = invoiceLifeCycleColumns();

  return (
    <View className="bg-white rounded-xl border border-gray-200 mt-6 p-3">
      <Text className="text-xl font-bold my-3">Invoice LifeCycle</Text>
      <Text className="text-sm mb-3">
        <Text className=" font-bold text-purple-700">Invoice No : </Text>
        <Text className="font-semibold text-black">
          {type === "quotation" || type === "bids" || type === "purchase-order" || type === "pre-order" ? invoiceNumber : invoiceLifeCycleData?.[0]?.metadata?.invoice_number ?? "--"}
        </Text>
      </Text>
      {invoiceLifeCycleData.length > 0 && (
        <CustomTable
          enableTooltip={false}
          columns={columns}
          data={invoiceLifeCycleData}
        />
      )}
    </View>
  );
}
