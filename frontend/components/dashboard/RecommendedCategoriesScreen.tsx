import img1 from "@/assets/images/graph.png";
import React from "react";
import { Dimensions, Image, Text, View } from "react-native";

const { width } = Dimensions.get("window");

// Premium responsive width
let cardWidth = (width - 40) / 2;

if (width >= 1200) {
  cardWidth = (width - 100) / 7;
} else if (width >= 992) {
  cardWidth = (width - 80) / 4;
} else if (width >= 768) {
  cardWidth = (width - 60) / 3;
} else {
  cardWidth = 220;
}

const recommended = [
  {
    id: 1,
    name: "Product Number Red",
    price: "₹499.00",
    img: img1,
    tag: "Most Popular",
  },
  {
    id: 2,
    name: "Product Number Red",
    price: "₹499.00",
    img: img1,
    tag: "Most Popular",
  },
  { id: 3, name: "Product Number Red", price: "₹499.00", img: img1 },
  { id: 4, name: "Product Number Red", price: "₹499.00", img: img1 },
  {
    id: 5,
    name: "Product Number Red",
    price: "₹499.00",
    img: img1,
    tag: "Most Popular",
  },
  {
    id: 6,
    name: "Product Number Red",
    price: "₹499.00",
    img: img1,
    tag: "Most Popular",
  },
];

const RecommendedCategoriesScreen = () => {
  return (
    <View className="px-4 pt-4 w-full">
      {/* Header */}
      <View className="flex-row justify-between items-center mb-6">
        <Text className="text-2xl font-bold mb-4 text-gray-800">
          Recommended Categories
        </Text>
        <Text className="text-purple-600 font-medium">View all</Text>
      </View>

      {/* Premium Grid */}
      <View
        className="flex-row flex-wrap"
        style={{ columnGap: 26, rowGap: 20, width: "100%" }}
      >
        {recommended.map((item) => (
          <View
            key={item.id}
            style={{
              width: cardWidth,
              padding: 14,
              borderRadius: 20,
              backgroundColor: "white",
              borderColor: "#E5E7EB",
              borderWidth: 1,
              shadowColor: "#000",
              shadowOpacity: 0.08,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 3 },
              elevation: 3,
            }}
          >
            {/* Tag */}
            {item.tag && (
              <View
                style={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                  backgroundColor: "#7C3AED",
                  paddingHorizontal: 10,
                  paddingVertical: 3,
                  borderRadius: 12,
                  zIndex: 1,
                }}
              >
                <Text style={{ color: "white", fontSize: 11 }}>{item.tag}</Text>
              </View>
            )}

            {/* Image */}
            <Image
              source={item.img}
              resizeMode="contain"
              style={{
                width: "100%",
                height: 150, // bigger like screenshot
                borderRadius: 14,
              }}
            />

            {/* Title */}
            <Text className="text-gray-900 font-semibold mt-3 text-base">
              {item.name}
            </Text>

            {/* Price */}
            <Text className="text-purple-600 font-bold mt-1">
              From {item.price}
            </Text>

            {/* Button */}
            <View
              style={{
                backgroundColor: "#7C3AED",
                paddingVertical: 10,
                borderRadius: 12,
                alignItems: "center",
                marginTop: 12,
              }}
            >
              <Text style={{ color: "white", fontWeight: "600" }}>Browse</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default RecommendedCategoriesScreen;
