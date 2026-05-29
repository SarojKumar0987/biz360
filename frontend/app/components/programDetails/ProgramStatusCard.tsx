/// ProgramStatusCard.tsx

import React from "react";
import { Text, View } from "react-native";

import {
  BadgeDollarSign,
  BellRing,
  CheckCircle2,
  CircleX,
  Lock,
  Megaphone,
  Trophy,
} from "lucide-react-native";

import ProgramSectionTitle from "./ProgramSectionTitle";

const FeatureCard = ({
  title,
  value,
  icon,
  iconBg,
}: {
  title: string;
  value: boolean;
  icon: React.ReactNode;
  iconBg: string;
}) => {
  return (
    <View className="mb-4 w-[24%] rounded-[22px] border border-[#E5E7EB] bg-[#FAFAFA] p-5">
      {/* TOP */}
      <View className="flex-row items-start justify-between">
        <View
          className="h-14 w-14 items-center justify-center rounded-2xl"
          style={{ backgroundColor: iconBg }}
        >
          {icon}
        </View>

        <View
          className={`rounded-full px-3 py-2 ${
            value ? "bg-[#DCFCE7]" : "bg-[#F3F4F6]"
          }`}
        >
          <Text
            className={`text-[11px] font-bold ${
              value ? "text-[#16A34A]" : "text-[#6B7280]"
            }`}
          >
            {value ? "Enabled" : "Disabled"}
          </Text>
        </View>
      </View>

      {/* CONTENT */}
      <Text className="mt-5 text-[18px] font-bold text-[#111827]">{title}</Text>

      <View className="mt-3 flex-row items-center">
        {value ? (
          <CheckCircle2 size={17} color="#16A34A" />
        ) : (
          <CircleX size={17} color="#9CA3AF" />
        )}

        <Text
          className={`ml-2 text-[14px] font-medium ${
            value ? "text-[#16A34A]" : "text-[#6B7280]"
          }`}
        >
          {value ? "Currently Active" : "Currently Inactive"}
        </Text>
      </View>
    </View>
  );
};

const ProgramStatusCard = ({ data }: any) => {
  const programType = data?.program_type || "";

  const financingFeatures = [
    {
      title: "Financing Enabled",
      value: data?.is_financing_enabled,
      icon: <BadgeDollarSign size={28} color="#16A34A" />,
      iconBg: "#DCFCE7",
    },
    {
      title: "Invoice Financing",
      value: data?.supports_invoice_financing,
      icon: <BadgeDollarSign size={28} color="#2563EB" />,
      iconBg: "#DBEAFE",
    },
    {
      title: "Auto Finance",
      value: data?.auto_finance_on_invoice,
      icon: <BadgeDollarSign size={28} color="#9333EA" />,
      iconBg: "#F3E8FF",
    },
    {
      title: "Incentive Enabled",
      value: data?.is_incentive_enabled,
      icon: <BellRing size={28} color="#D97706" />,
      iconBg: "#FEF3C7",
    },
    {
      title: "Leaderboard",
      value: data?.show_leaderboard,
      icon: <Trophy size={28} color="#0284C7" />,
      iconBg: "#E0F2FE",
    },
    {
      title: "Exclusive Program",
      value: data?.is_exclusive_program,
      icon: <Lock size={28} color="#DC2626" />,
      iconBg: "#FEE2E2",
    },
  ];

  const promotionFeatures = [
    {
      title: "Promotion Enabled",
      value: data?.is_promotion_enabled,
      icon: <Megaphone size={28} color="#D97706" />,
      iconBg: "#FEF3C7",
    },
    {
      title: "Leaderboard",
      value: data?.show_leaderboard,
      icon: <Trophy size={28} color="#0284C7" />,
      iconBg: "#E0F2FE",
    },
    {
      title: "Exclusive Program",
      value: data?.is_exclusive_program,
      icon: <Lock size={28} color="#DC2626" />,
      iconBg: "#FEE2E2",
    },
  ];

  const allFeatures = [
    ...financingFeatures,
    {
      title: "Promotion Enabled",
      value: data?.is_promotion_enabled,
      icon: <Megaphone size={28} color="#D97706" />,
      iconBg: "#FEF3C7",
    },
  ];

  let features = [];

  if (programType === "FINANCING") {
    features = financingFeatures;
  } else if (programType === "PROMOTION") {
    features = promotionFeatures;
  } else {
    // SUPPLY_CHAIN / CUSTOM
    features = allFeatures;
  }

  return (
    <View className="mx-4 mt-6 rounded-[28px] border border-[#E5E7EB] bg-white p-6">
      <ProgramSectionTitle
        title="Program Features"
        subtitle="Manage and monitor enabled program functionalities."
      />

      <View className="mt-6 flex-row flex-wrap justify-start gap-3">
        {features?.map((item: any, index: number) => (
          <FeatureCard
            key={index}
            title={item.title}
            value={item.value}
            icon={item.icon}
            iconBg={item.iconBg}
          />
        ))}
      </View>
    </View>
  );
};

export default ProgramStatusCard;
