import React from "react";

import { ScrollView, View } from "react-native";

import { suppliers } from "./constants/marketplaceData";
import EnterpriseSupplierCard from "./EnterpriseSupplierCard";

const EnterpriseSupplierSlider = () => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: 24,
      }}
    >
      {suppliers.map((item) => (
        <View key={item.id} className="mr-5">
          <EnterpriseSupplierCard item={item} />
        </View>
      ))}
    </ScrollView>
  );
};

export default EnterpriseSupplierSlider;
