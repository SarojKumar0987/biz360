/// ProgramExtraInfo.tsx

import React from "react";
import { Text, View } from "react-native";

import {
    ArrowRight,
    Check,
    Download,
    FileText,
    Headphones,
} from "lucide-react-native";

const SectionTitle = ({ title }: { title: string }) => {
  return <Text className="text-[22px] font-bold text-[#111827]">{title}</Text>;
};

const BulletItem = ({ label }: { label: string }) => {
  return (
    <View className="mb-5 flex-row items-center">
      <View className="h-7 w-7 items-center justify-center rounded-full bg-[#ECFDF5]">
        <Check size={15} color="#16A34A" strokeWidth={3} />
      </View>

      <Text className="ml-4 flex-1 text-[16px] text-[#4B5563]">{label}</Text>
    </View>
  );
};

const DocumentItem = ({ label }: { label: string }) => {
  return (
    <View className="mb-5 flex-row items-center justify-between">
      <View className="flex-row items-center">
        <View className="h-8 w-8 items-center justify-center rounded-full bg-[#ECFDF5]">
          <FileText size={16} color="#16A34A" />
        </View>

        <Text className="ml-4 text-[16px] text-[#374151]">{label}</Text>
      </View>

      <View className="flex-row items-center">
        <Download size={16} color="#16A34A" />

        <Text className="ml-2 text-[14px] font-semibold text-[#6B7280]">
          PDF
        </Text>
      </View>
    </View>
  );
};

const ProgramExtraInfo = () => {
  return (
    <View className="mx-4 mt-6 flex-row gap-5">
      {/* WHO CAN APPLY */}
      <View className="flex-1 rounded-[24px] border border-[#E5E7EB] bg-[#FCFCFC] p-6">
        <SectionTitle title="Who Can Apply?" />

        <Text className="mt-3 text-[15px] leading-6 text-[#6B7280]">
          This program is open to registered businesses involved in:
        </Text>

        <View className="mt-6">
          <BulletItem label="Agriculture & Allied Activities" />

          <BulletItem label="Agri Commodity Trading" />

          <BulletItem label="Food Processing" />

          <BulletItem label="Agri Input Supply" />

          <BulletItem label="Logistics & Warehousing" />
        </View>
      </View>

      {/* ELIGIBILITY */}
      <View className="flex-1 rounded-[24px] border border-[#E5E7EB] bg-[#FCFCFC] p-6">
        <SectionTitle title="Eligibility Criteria" />

        <View className="mt-8">
          <BulletItem label="Business vintage: Minimum 1 year" />

          <BulletItem label="Annual turnover: ₹10 Lakhs and above" />

          <BulletItem label="GST registered business" />

          <BulletItem label="Bank account in business name" />

          <BulletItem label="Good credit track record" />
        </View>
      </View>

      {/* DOCUMENTS */}
      <View className="flex-1 rounded-[24px] border border-[#E5E7EB] bg-[#FCFCFC] p-6">
        <SectionTitle title="Program Documents" />

        <View className="mt-8">
          <DocumentItem label="Program Terms & Conditions" />

          <DocumentItem label="Scheme Details Brochure" />

          <DocumentItem label="Eligibility Criteria" />
        </View>

        {/* HELP BOX */}
        <View className="mt-8 rounded-[20px] bg-[#F0FDF4] p-5">
          <View className="flex-row items-center">
            <View className="h-12 w-12 items-center justify-center rounded-full bg-[#DCFCE7]">
              <Headphones size={24} color="#16A34A" />
            </View>

            <View className="ml-4 flex-1">
              <Text className="text-[18px] font-bold text-[#111827]">
                Need help?
              </Text>

              <View className="mt-2 flex-row items-center">
                <Text className="text-[15px] font-semibold text-[#16A34A]">
                  Contact our support team
                </Text>

                <ArrowRight
                  size={16}
                  color="#16A34A"
                  style={{ marginLeft: 6 }}
                />
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ProgramExtraInfo;
