/// ProgramInfoCard.tsx

import { formatDateAndTime } from "@/utility/commonMethod";
import { CheckCircle2, CircleX } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";

const Item = ({
  label,
  value,
  green,
  icon,
}: {
  label: string;
  value: any;
  green?: boolean;
  icon?: boolean;
}) => {
  return (
    <View className="mb-5 w-[32%]  p-4">
      <Text className="text-[13px] font-medium text-[#6B7280]">{label}</Text>

      {icon ? (
        <View className="mt-3 flex-row items-center">
          {green ? (
            <CheckCircle2 size={18} color="#16A34A" />
          ) : (
            <CircleX size={18} color="#9CA3AF" />
          )}

          <Text
            className={`ml-2 text-[16px] font-bold ${
              green ? "text-green-600" : "text-gray-700"
            }`}
          >
            {value}
          </Text>
        </View>
      ) : (
        <Text
          className={`mt-2 text-[16px] font-bold ${
            green ? "text-green-600" : "text-gray-700"
          }`}
        >
          {value}
        </Text>
      )}
    </View>
  );
};

const ProgramInfoCard = ({ data }: any) => {
  const highlights =
    data?.program_highlights?.length > 0
      ? data?.program_highlights
      : [
          "Flexible financing up to ₹5 Cr",
          "Competitive interest rates",
          "Quick approval & disbursal",
          "Multiple lender options",
          "For both Buyers & Sellers",
        ];

  return (
    <View className="mx-4  ">
      {/* bg-white rounded-xl border border-gray-200 mt-6  shadow-sm */}
      <View className="flex-row gap-4">
        {/* LEFT SIDE */}
        <View className="w-[32%]  bg-white shadow-sm p-5 rounded-md">
          <Text className="text-[24px] font-bold text-[#111827]">
            Program Highlights
          </Text>

          <View className="mt-3">
            {highlights.map((item: string, index: number) => (
              <View key={index} className=" flex-row gap-2 items-center">
                <View className="h-9 w-9 items-center justify-center rounded-full bg-[#ECFDF5]">
                  <CheckCircle2 size={18} color="#16A34A" />
                </View>

                <Text className="ml-4 flex-1 text-[16px] leading-6 text-[#374151]">
                  {item}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* RIGHT SIDE */}
        <View className="flex-1  bg-white shadow-sm p-5 rounded-md">
          <View className="flex-row flex-wrap justify-between">
            <Item
              label="Program Type"
              value={data?.program_type || "FINANCING"}
              green
            />

            <Item
              label="Visibility"
              value={data?.visibility || "PUBLIC"}
              green
            />

            <Item
              label="Status"
              value={data?.program_status || "ACTIVE"}
              green
            />

            <Item
              label="Start Date"
              value={formatDateAndTime(data?.start_date)}
            />

            <Item label="End Date" value={formatDateAndTime(data?.end_date)} />

            <Item label="Max Members" value={data?.max_members || "0"} />

            <Item
              label="Current Members"
              value={data?.current_member_count || "1"}
            />

            <Item label="Anchor Type" value={data?.anchor_type || ""} />

            <Item label="Anchor" value={data?.anchor_name || ""} />

            <Item
              label="Financing Enabled"
              value={data?.is_financing_enabled ? "Yes" : "No"}
              green={data?.is_financing_enabled}
              icon
            />

            <Item
              label="Invoice Financing"
              value={data?.supports_invoice_financing ? "Enabled" : "No"}
              green={data?.supports_invoice_financing}
              icon
            />

            <Item
              label="Exclusive Program"
              value={data?.is_exclusive_program ? "Yes" : "No"}
              green={false}
              icon
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default ProgramInfoCard;
