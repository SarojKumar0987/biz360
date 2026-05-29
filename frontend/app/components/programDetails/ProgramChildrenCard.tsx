/// ProgramChildrenCard.tsx

import React from "react";
import { Text, View } from "react-native";

import { ShieldCheck, UserRound } from "lucide-react-native";

const StatCard = ({
  label,
  value,
  subValue,
}: {
  label: string;
  value: string;
  subValue?: string;
}) => {
  return (
    <View className="flex-1 border-r border-[#F3F4F6] px-4 last:border-r-0">
      <Text className="text-[13px] text-[#6B7280]">{label}</Text>

      <Text className="mt-2 text-[22px] font-bold text-[#111827]">{value}</Text>

      {subValue ? (
        <Text className="mt-1 text-[12px] text-[#6B7280]">{subValue}</Text>
      ) : null}
    </View>
  );
};

const FeatureTag = ({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) => {
  return (
    <View className="mr-3 mt-3 flex-row items-center rounded-full border border-[#E5E7EB] bg-[#FAFAFA] px-4 py-2">
      {icon}

      <Text className="ml-2 text-[13px] text-[#4B5563]">{label}</Text>
    </View>
  );
};

const RightInfo = ({ label, value }: { label: string; value: string }) => {
  return (
    <View className="mb-6 flex-row justify-between">
      <Text className="text-[13px] text-[#6B7280]">{label}</Text>

      <Text className="text-[14px] font-semibold text-[#111827]">{value}</Text>
    </View>
  );
};

type Props = {
  lenders: any[];
  handleViewDocuments: (item: any) => void;
};

const ProgramChildrenCard = ({ lenders, handleViewDocuments }: Props) => {
  const lenderList = lenders;

  return (
    <View className="my-5">
      {lenderList?.map((item: any, index: number) => {
        const eligibilityData = item?.eligibility
          ? JSON.parse(item.eligibility)
          : {};

        const rulesData = item?.rules_json ? JSON.parse(item.rules_json) : {};
        return (
          <View
            key={index}
            className="mt-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <View className="flex-row justify-between">
              {/* LEFT */}
              <View className="w-[68%]">
                {/* TOP */}
                <View className="flex-row">
                  {/* ICON */}
                  <View className="h-[72px] w-[72px] items-center justify-center rounded-2xl bg-[#ECFDF5]">
                    <UserRound size={34} color="#16A34A" />
                  </View>

                  {/* CONTENT */}
                  <View className="ml-5 flex-1">
                    <View className="flex-row ">
                      <View className="self-start rounded-full bg-[#F3F4F6] px-3 py-1">
                        <Text className="text-[10px] font-bold text-[#4B5563]">
                          {item?.financing_type || "--"} FINANCING
                        </Text>
                      </View>
                      <View
                        className={`self-start rounded-full px-3 py-1 ml-2 ${
                          item?.status === "ACTIVE"
                            ? "bg-[#DCFCE7]"
                            : item?.status === "PENDING"
                              ? "bg-[#FEF3C7]"
                              : "bg-[#FEE2E2]"
                        }`}
                      >
                        <Text
                          className={`text-[10px] font-bold ${
                            item?.status === "ACTIVE"
                              ? "text-[#16A34A]"
                              : item?.status === "PENDING"
                                ? "text-[#D97706]"
                                : "text-[#DC2626]"
                          }`}
                        >
                          {item?.status || "--"}
                        </Text>
                      </View>
                    </View>

                    <Text className="mt-3 text-[28px] font-bold text-[#111827]">
                      {item?.scheme_name || "--"}
                    </Text>

                    <Text className="mt-2 text-[15px] leading-7 text-[#6B7280]">
                      Working capital financing for buyers to purchase agri
                      commodities and raw materials.
                    </Text>
                  </View>
                </View>

                {/* STATS */}
                <View className="mt-8 flex-row rounded-2xl bg-[#FAFAFA] py-5">
                  <StatCard
                    label="Min Amount"
                    value={`₹${item?.min_amount || "--"}`}
                  />

                  <StatCard
                    label="Max Amount"
                    value={`₹${item?.max_amount || "--"}`}
                  />

                  <StatCard
                    label="Interest Rate"
                    value={`${item?.interest_rate_start || "0"}%`}
                    subValue="p.a onwards"
                  />

                  <StatCard
                    label="Tenure"
                    value={`${item?.tenure_months || "-"} months`}
                  />
                </View>

                {/* ELIGIBILITY */}
                {Object.keys(eligibilityData).length > 0 && (
                  <View className="mt-3">
                    <Text className="mb-2 text-[13px] font-bold tracking-wide text-[#111827]">
                      ELIGIBILITY
                    </Text>

                    <View className="flex-row flex-wrap">
                      {Object.entries(eligibilityData).map(
                        ([key, value]: any) => (
                          <FeatureTag
                            key={key}
                            icon={<UserRound size={15} color="#16A34A" />}
                            label={`${key} : ${value}`}
                          />
                        ),
                      )}
                    </View>
                  </View>
                )}

                {/* RULES */}
                {Object.keys(rulesData).length > 0 && (
                  <View className="mt-3">
                    <Text className="mb-2 text-[13px] font-bold tracking-wide text-[#111827]">
                      RULES
                    </Text>

                    <View className="flex-row flex-wrap">
                      {Object.entries(rulesData).map(([key, value]: any) => (
                        <FeatureTag
                          key={key}
                          icon={<ShieldCheck size={15} color="#16A34A" />}
                          label={`${key} : ${value}`}
                        />
                      ))}
                    </View>
                  </View>
                )}

                {/* FEATURES */}
                {/* <View className="mt-5 flex-row flex-wrap">
                  <FeatureTag
                    icon={<Clock3 size={15} color="#16A34A" />}
                    label="Fast Approval"
                  />

                  <FeatureTag
                    icon={<BadgeDollarSign size={15} color="#16A34A" />}
                    label="Flexible Tenure"
                  />

                  <FeatureTag
                    icon={<FileText size={15} color="#16A34A" />}
                    label="Digital Disbursal"
                  />
                </View> */}
              </View>

              {/* RIGHT */}
              <View className="w-[28%] rounded-[20px] bg-[#FAFAFA] p-5  max-h-80">
                <RightInfo label="Program" value={item?.program_name || "--"} />

                <RightInfo
                  label="Lender Type"
                  value={item?.lender_type || "--"}
                />

                <View className="flex-row items-center justify-between">
                  <Text className="text-[13px] text-[#6B7280]">
                    Risk Category
                  </Text>

                  <View className="mt-3 self-start rounded-full bg-[#DCFCE7] px-4 py-2">
                    <Text className="text-[12px] font-bold text-[#16A34A]">
                      {item?.risk_category || "LOW"}
                    </Text>
                  </View>
                </View>

                {/* BUTTON */}
                <View className="mt-10">
                  <View className="rounded-xl bg-[#16A34A] py-4">
                    <Text className="text-center text-[16px] font-bold text-white">
                      Apply Now →
                    </Text>
                  </View>

                  <Text
                    className="mt-5 text-center text-[15px] cursor-pointer font-semibold text-[#16A34A]"
                    onPress={() => {
                      handleViewDocuments(item);
                    }}
                  >
                    View Documents →
                  </Text>
                </View>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
};

export default ProgramChildrenCard;
