/// ProgramTags.tsx

import React from "react";
import { Text, View } from "react-native";

import {
  BadgeDollarSign,
  FileCheck2,
  FileText,
  Globe,
  ShieldCheck,
} from "lucide-react-native";

const Tag = ({
  label,
  icon,
  iconBg,
  iconColor,
}: {
  label: string;
  icon: any;
  iconBg: string;
  iconColor: string;
}) => {
  const Icon = icon;

  return (
    <View className="flex-row items-center rounded-full bg-white px-4 py-3">
      <View
        className="mr-3 items-center justify-center rounded-full p-2"
        style={{ backgroundColor: iconBg }}
      >
        <Icon size={16} color={iconColor} />
      </View>

      <Text className="text-sm font-semibold text-gray-500">{label}</Text>
    </View>
  );
};

const ProgramTags = ({ data }: any) => {
  return (
    <View className="mx-4 mt-6">
      <View className="flex-row items-start">
        <Text className="text-[15px] font-bold text-gray-800">
          Terms & Conditions :
        </Text>

        <Text className="text-[15px] ml-3 font-normal text-gray-600">
          {data?.terms_conditions}
        </Text>
      </View>
      <View className="mt-5 flex-row flex-wrap gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <Tag
          label="Supports Invoice Financing"
          icon={FileText}
          iconBg="#DCFCE7"
          iconColor="#16A34A"
        />

        <Tag
          label="Multiple Financing Schemes"
          icon={BadgeDollarSign}
          iconBg="#DBEAFE"
          iconColor="#2563EB"
        />

        <Tag
          label="Trusted Lenders"
          icon={ShieldCheck}
          iconBg="#FEF3C7"
          iconColor="#D97706"
        />

        <Tag
          label="Digital & Paperless Process"
          icon={FileCheck2}
          iconBg="#F3E8FF"
          iconColor="#9333EA"
        />

        {data?.visibility && (
          <Tag
            label={data?.visibility}
            icon={Globe}
            iconBg="#E0F2FE"
            iconColor="#0284C7"
          />
        )}
      </View>
    </View>
  );
};

export default ProgramTags;
