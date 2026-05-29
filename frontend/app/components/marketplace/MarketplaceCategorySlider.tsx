import React from "react";

import { ScrollView, View } from "react-native";

import MarketplaceCategoryCard from "./MarketplaceCategoryCard";
import { agroCategories } from "./constants/marketplaceData";

const MarketplaceCategorySlider = () => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingRight: 24,
      }}
    >
      <View className="flex-row flex-wrap justify-center gap-x-4">
        {agroCategories.map((item) => (
          //   <View key={item.id}>
          <MarketplaceCategoryCard key={item.id} item={item} />
          //   </View>
        ))}
      </View>
    </ScrollView>
  );
};

export default MarketplaceCategorySlider;
