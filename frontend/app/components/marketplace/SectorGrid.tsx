import React from "react";
import { View } from "react-native";
import SectorCard from "./SectorCard";
import { sectors } from "./constants/marketplaceData";

const SectorGrid = () => {
  return (
    <View className="px-6 -mt-10 z-50">
      <View className="flex-row flex-wrap justify-center gap-x-4">
        {sectors.map((item) => (
          <SectorCard key={item.id} item={item} />
        ))}
      </View>
    </View>
  );
};

export default SectorGrid;
