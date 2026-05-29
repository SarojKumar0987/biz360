import MenuCard from "@/components/dashboard/MenuCard";
import { useRouter } from "expo-router";
import React from "react";
import { useColorScheme, useWindowDimensions, View } from "react-native";
import InvoiceHeader from "../add-item-invoice/components/createInvoiceComponents/InvoiceHeader";

import { Clock, Receipt, Wallet } from "lucide-react-native";

const Card = ({ title, icon: Icon, onPress }: any) => {
  const { width } = useWindowDimensions();

  const getColumns = () => {
    if (width < 480) return 2;
    if (width < 768) return 3;
    if (width < 1024) return 4;
    return 5;
  };

  const columns = getColumns();

  return (
    <View style={{ flexBasis: `${100 / columns}%` }} className="px-2 mb-4">
      <MenuCard title={title} icon={Icon} onPress={onPress} />
    </View>
  );
};

const PaymentsHomePage: React.FC = () => {
  const router = useRouter();
  const theme = useColorScheme();

  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <InvoiceHeader
        title="Receipts & Payments"
        subTitle="Invoice / Receipts & Payments"
      />

      <View className="flex-row flex-wrap -mx-2 py-5">
        <Card
          title="Payments Request"
          icon={Receipt}
          onPress={() => router.push("/dashboard/payments-request" as any)}
        />

        <Card
          title="Payment History"
          icon={Clock}
          onPress={() => router.push("/dashboard/payments-history" as any)}
        />

        <Card
          title="Receipts"
          icon={Wallet}
          onPress={() => router.push("/dashboard/receipts" as any)}
        />
      </View>
    </View>
  );
};

export default PaymentsHomePage;
