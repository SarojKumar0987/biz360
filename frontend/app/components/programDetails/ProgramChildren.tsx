import React from "react";
import { Text, View } from "react-native";

import ProgramChildrenCard from "./ProgramChildrenCard";
import ProgramSectionTitle from "./ProgramSectionTitle";

const ProgramChildren = ({ lenders, handleViewDocuments }: any) => {
  const lenderList = lenders;

  return (
    <View className="mx-4 mt-4 rounded-2xl border border-gray-200 bg-white p-6">
      <ProgramSectionTitle
        title={`Financing Schemes (${lenderList?.length})`}
        subtitle="Choose the scheme that best fits your business needs."
      />
      {lenderList?.length === 0 ? (
        <View className="items-center justify-center py-10">
          <Text className="text-[18px] font-semibold text-[#374151]">
            No Financing Schemes Available
          </Text>

          <Text className="mt-2 text-center text-[14px] leading-6 text-[#6B7280]">
            Currently there are no financing schemes added for this program.
          </Text>
        </View>
      ) : (
        <ProgramChildrenCard
          lenders={lenderList}
          handleViewDocuments={handleViewDocuments}
        />
      )}
    </View>
  );
};

export default ProgramChildren;
