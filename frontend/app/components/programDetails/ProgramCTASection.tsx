/// ProgramCTASection.tsx

import React from "react";
import { Text, View } from "react-native";

import {
    ArrowRight,
    BadgeCheck,
    CircleDollarSign,
    Headphones,
    ShieldCheck,
} from "lucide-react-native";

const FeatureItem = ({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) => {
  return (
    <View className="flex-row items-start">
      <View className="h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5]">
        {icon}
      </View>

      <View className="ml-4">
        <Text className="text-[15px] font-bold text-[#111827]">{title}</Text>

        <Text className="mt-1 text-[13px] text-[#6B7280]">{subtitle}</Text>
      </View>
    </View>
  );
};

const ProgramCTASection = () => {
  return (
    <View className="mx-4 mb-6">
      {/* TOP CTA */}
      <View className="overflow-hidden rounded-[28px] bg-[#F3FAF6] px-8 py-8">
        <View className="flex-row items-center justify-between">
          {/* LEFT */}
          <View className="w-[55%]">
            <Text className="text-[40px] font-bold text-[#111827]">
              Ready to grow your business?
            </Text>

            <Text className="mt-4 text-[17px] leading-8 text-[#4B5563]">
              Join thousands of businesses already benefiting from our financing
              and supply chain programs.
            </Text>
          </View>

          {/* RIGHT */}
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
          {/* <View className="items-center justify-center">
            <View className="h-[220px] w-[220px] items-center justify-center rounded-full bg-[#DCFCE7]">
              <TrendingUp size={120} color="#16A34A" />
            </View>
          </View> */}
        </View>
      </View>

      {/* BOTTOM FEATURES */}
      <View className="mt-3  flex-row justify-between rounded-[24px] bg-white px-6 py-6">
        <FeatureItem
          icon={<ShieldCheck size={24} color="#16A34A" />}
          title="100% Secure Process"
          subtitle="Your data is safe with us"
        />

        <FeatureItem
          icon={<CircleDollarSign size={24} color="#16A34A" />}
          title="Quick Approval"
          subtitle="Get funds in no time"
        />

        <FeatureItem
          icon={<BadgeCheck size={24} color="#16A34A" />}
          title="Trusted by Businesses"
          subtitle="Join our growing community"
        />

        <FeatureItem
          icon={<Headphones size={24} color="#16A34A" />}
          title="Dedicated Support"
          subtitle="We’re here to help"
        />
      </View>
    </View>
  );
};

export default ProgramCTASection;
