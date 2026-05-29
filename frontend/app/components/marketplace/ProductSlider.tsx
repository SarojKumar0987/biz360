import React, { useRef } from "react";

import { Dimensions, TouchableOpacity, View } from "react-native";

import Carousel from "react-native-reanimated-carousel";

import { Ionicons } from "@expo/vector-icons";

import ProductCard from "./ProductCard";
import { products } from "./constants/marketplaceData";

const screenWidth = Dimensions.get("window").width;

const CARD_WIDTH = 270;
const SIDE_PADDING = 50;

const ProductSlider = (type: any) => {
  const carouselRef = useRef<any>(null);

  return (
    <View className="relative mt-6">
      {/* LEFT BUTTON */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() =>
          carouselRef.current?.scrollTo({
            count: -1,
            animated: true,
          })
        }
        className="
          absolute
          left-1
          top-[38%]
          z-50
          w-11
          h-11
          rounded-full
          bg-white
          border
          border-slate-200
          items-center
          justify-center
        "
        style={{
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 3,
          },
          shadowOpacity: 0.08,
          shadowRadius: 10,
          elevation: 5,
        }}
      >
        <Ionicons name="chevron-back" size={18} color="#0f172a" />
      </TouchableOpacity>

      {/* RIGHT BUTTON */}
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() =>
          carouselRef.current?.scrollTo({
            count: 1,
            animated: true,
          })
        }
        className="
          absolute
          right-1
          top-[38%]
          z-50
          w-11
          h-11
          rounded-full
          bg-white
          border
          border-slate-200
          items-center
          justify-center
        "
        style={{
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 3,
          },
          shadowOpacity: 0.08,
          shadowRadius: 10,
          elevation: 5,
        }}
      >
        <Ionicons name="chevron-forward" size={18} color="#0f172a" />
      </TouchableOpacity>

      {/* CAROUSEL */}
      <View
        style={{
          paddingHorizontal: SIDE_PADDING,
        }}
      >
        <Carousel
          ref={carouselRef}
          loop={true}
          autoPlay={true}
          autoPlayInterval={2000}
          scrollAnimationDuration={900}
          pagingEnabled={false}
          snapEnabled={false}
          width={CARD_WIDTH}
          height={430}
          data={products}
          enabled={true}
          style={{
            width: screenWidth - SIDE_PADDING * 2,
          }}
          mode="normal"
          renderItem={({ item }) => (
            <View className="mr-4">
              <ProductCard item={item} />
            </View>
          )}
        />
      </View>
    </View>
  );
};

export default ProductSlider;
