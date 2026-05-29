import React from "react";
import { ImageBackground, Text, View } from "react-native";

import MarketplaceSearch from "./MarketplaceSearch";

const MarketplaceHero = () => {
  return (
    <ImageBackground
      source={{
        uri: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&q=80",
      }}
      className="h-[420px] justify-center"
      resizeMode="cover"
    >
      <View className="absolute inset-0 bg-black/60" />

      <View className="px-6 items-center">
        <Text className="text-white text-4xl font-black text-center">
          The Unified Industrial Hub
        </Text>

        <Text className="text-slate-200 text-center mt-4 text-base max-w-[600px]">
          Explore specialized B2B catalogs, verified suppliers, and tailored
          financing programs across 40+ sectors.
        </Text>

        <MarketplaceSearch />
      </View>
    </ImageBackground>
  );
};

export default MarketplaceHero;
