import { Text, View } from "react-native";
import { calculateInvoiceSummary } from "../../services/invoiceSummary";

const Row = ({ label, value }: any) => (
  <View className="flex-row justify-between py-1">
    <Text className="text-purple-700 font-semibold text-sm">{label}</Text>
    <Text className="font-medium text-sm">{value}</Text>
  </View>
);

const formatCurrency = (value: number) =>
  `₹ ${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

interface Props {
  invoiceData: any[];
}

export default function SummaryBox({ invoiceData }: Props) {
  const summary = calculateInvoiceSummary(invoiceData);

  const taxableAmount = summary.subtotal - summary.discount;

  // const { grandTotal } = calculateRoundOff(summary.total);

  return (
    <View className="bg-white rounded-xl p-4">
      <Row label="Sub Total" value={formatCurrency(summary.subtotal)} />
      <Row label="Total Discount" value={formatCurrency(summary.discount)} />
      <Row label="Total Taxable Amount" value={formatCurrency(taxableAmount)} />
      <Row label="Total Tax" value={formatCurrency(summary.tax)} />

      <View className="border-t border-gray-300 mt-2 pt-2">
        <Row label="Total Payable" value={formatCurrency(summary.total)} />
      </View>
    </View>
  );
}
