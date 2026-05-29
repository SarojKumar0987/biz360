import GlobalSearchField from "@/components/dashboard/GlobalSearchField";
import React from "react";
import { View } from "react-native";

const MarketplaceSearch = () => {
  return (
    <View className="w-full md:w-[400px] mt-5   ">
      <GlobalSearchField
        value={""}
        onChange={() => {}}
        placeHolder="Search products, categories, GSTIN..."
        hight={16}
        positionTop="6"
      />
    </View>
  );
};

export default MarketplaceSearch;
