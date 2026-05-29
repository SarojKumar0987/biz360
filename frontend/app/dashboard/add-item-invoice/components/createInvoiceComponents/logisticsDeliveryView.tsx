import { formatDateAndTime } from "@/utility/commonMethod";
import { MaterialIcons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

interface Props {
  logisticsDetailsData: any;
  type?: any;
  onClickLogistics: (type: string) => void;
}

export default function LogisticsDeliveryView({
  logisticsDetailsData,
  type,
  onClickLogistics,
}: Props) {
  console.log("Logistics Details Data:", logisticsDetailsData);
  const RowItem = ({ label, value }: any) => (
    <View className="w-[48%] mb-3">
      <Text className="text-xs text-gray-500">{label}</Text>
      <Text className="text-sm font-medium text-gray-800">{value || "-"}</Text>
    </View>
  );
  return (
    <View className="bg-white rounded-xl border border-gray-200 mt-6 p-3">
      <View className="flex-row  gap-6 my-2">
        <Text className="text-lg font-semibold text-gray-800">
          Logistics Details
        </Text>
        {type === "sales" && (
          <TouchableOpacity
            className="flex-row items-center justify-between "
            onPress={() => {
              onClickLogistics("AddAndUpdate");
            }}
          >
            <View className="bg-purple-100 px-3 py-2  rounded-full flex-row items-center">
              <Text className=" mr-2">
                {logisticsDetailsData ? "Update" : "Add"} Logistics
              </Text>
              <MaterialIcons name="local-shipping" size={18} color="#7c3aed" />
            </View>
          </TouchableOpacity>
        )}
      </View>
      {logisticsDetailsData && (
        <View className="flex-row flex-wrap justify-between">
          <RowItem
            label="Delivery Type"
            value={logisticsDetailsData.delivery_type}
          />
          <RowItem label="Status" value={logisticsDetailsData.status} />

          <RowItem
            label="Transporter"
            value={logisticsDetailsData.transporter_name}
          />
          <RowItem
            label="GSTIN"
            value={logisticsDetailsData.transporter_gstin}
          />

          <RowItem
            label="Vehicle No"
            value={logisticsDetailsData.vehicle_number}
          />
          <RowItem label="LR Number" value={logisticsDetailsData.lr_number} />

          <RowItem
            label="Tracking No"
            value={logisticsDetailsData.tracking_number}
          />
          <RowItem
            label="Distance (KM)"
            value={logisticsDetailsData.distance_km}
          />

          <RowItem
            label="Dispatch Date"
            value={formatDateAndTime(logisticsDetailsData.dispatch_date)}
          />
          <RowItem
            label="Expected Delivery"
            value={formatDateAndTime(
              logisticsDetailsData.expected_delivery_date,
            )}
          />

          <RowItem label="Notes" value={logisticsDetailsData.delivery_notes} />
        </View>
      )}
    </View>
  );
}
