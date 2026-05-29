import CustomButton from "@/components/custom/CustomButton";
import { router } from "expo-router";
import { Text, View } from "react-native";

interface Props {
  title: string;
  subTitle?: string;
}
export default function InvoiceHeader({ title, subTitle }: Props) {
  return (
    <View className=" flex flex-row justify-between">
      <View className=" flex-col ">
        <View>
          <Text className="text-2xl font-semibold text-gray-900">{title}</Text>
        </View>
        <Text className="text-purple-600 text-sm mt-1">{subTitle}</Text>
      </View>
      <CustomButton
        title="Back"
        iconName="arrow-back"
        gradient
        onPress={() => router.back()}
      />
    </View>
  );
}
