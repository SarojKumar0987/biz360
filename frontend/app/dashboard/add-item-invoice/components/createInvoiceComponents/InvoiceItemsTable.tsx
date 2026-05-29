import CustomTable from "@/components/custom/CustomTable";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { invoiceItemColumns } from "./invoiceItemFields";

interface Props {
  invoiceData: any[];
  onEdit: (row: any) => void;
  onDelete: (row: any) => void;
  isEditState: boolean;
}

export default function InvoiceItemsTable({
  invoiceData,
  isEditState,
  onEdit,
  onDelete,
}: Props) {
  const columns = invoiceItemColumns(isEditState);

  return (
    <View className="bg-white rounded-xl border border-gray-200 mt-6">
      {invoiceData?.length > 0 ? (
        <CustomTable
          enableTooltip={false}
          columns={columns}
          data={invoiceData}
          onDelete={(row) => onDelete(row)}
          onEdit={(row) => onEdit(row)}
        />
      ) : (
        <View className="py-6 items-center justify-center border border-gray-200 rounded-lg">
          <Ionicons name="document-text-outline" size={22} color="#9CA3AF" />
          <Text className="text-gray-500 mt-1 text-xs">
            No invoice items added yet
          </Text>
        </View>
      )}
    </View>
  );
}
