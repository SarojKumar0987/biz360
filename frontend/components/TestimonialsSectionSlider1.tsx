import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Platform,
  Text,
  View,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";

const { width } = Dimensions.get("window");
const GAP = 24;
const CARD_WIDTH = width > 1200 ? 540 : width > 900 ? 420 : width * 0.9; // ✅ Mobile centered width
const visibleCards = width > 1200 ? 2 : width > 900 ? 2 : 1;

const testimonials = [
  {
    id: 1,
    business: "Kavita Textiles – Surat, Gujarat",
    before: "Struggled with sourcing raw materials at competitive prices.",
    after:
      "Using Bizhub’s Verified Vendors network, reduced procurement costs by 20% and secured bulk orders from across India.",
    quote:
      "Bizhub helped us scale faster with verified, trustworthy suppliers.",
  },
  {
    id: 2,
    business: "Grocery Mart – Lucknow, UP",
    before:
      "Manual inventory tracking and inconsistent supplier communications.",
    after:
      "Automated inventory using Bizhub’s smart tools, resulting in 3X faster restocking and 30% fewer stockouts.",
    quote: "Now, we manage inventory digitally and never miss a sale.",
  },
  {
    id: 3,
    business: "Tridev Steel Works – Indore, MP",
    before: "Poor online presence, limited lead generation.",
    after:
      "Revamped website + SEO from Bizhub services helped them get 5X more vendor inquiries and increased B2B transactions.",
    quote: "Our digital growth began with Bizhub’s team—it was a game changer.",
  },
];

const TestimonialsSectionSlider1 = () => {
  const isWeb = Platform.OS === "web";
  const [start, setStart] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const getSlice = () => {
    let arr = [];
    for (let i = 0; i < visibleCards; i++) {
      arr.push(testimonials[(start + i) % testimonials.length]);
    }
    return arr;
  };

  const animateSlide = () => {
    slideAnim.setValue(CARD_WIDTH + GAP);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 500,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    if (!isWeb) return;
    const interval = setInterval(() => {
      setStart((prev) => {
        animateSlide();
        return (prev + 1) % testimonials.length;
      });
    }, 3200);
    return () => clearInterval(interval);
  }, [isWeb]);

  const renderCard = (item: any, key: number) => (
    <View
      key={key}
      style={{
        width: CARD_WIDTH,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 24,
        marginRight: isWeb ? GAP : 0,
        shadowColor: "#000",
        shadowOpacity: 0.09,
        shadowRadius: 10,
        elevation: 3,
        borderWidth: 1,
        borderColor: "#F1F1F1",
      }}
    >
      <Text style={{ fontSize: 18, fontWeight: "700", marginBottom: 14 }}>
        {item.business}
      </Text>

      <Text style={{ color: "#d22", fontWeight: "bold" }}>Before:</Text>
      <Text style={{ color: "#555", marginBottom: 10 }}>{item.before}</Text>

      <Text style={{ color: "#0066cc", fontWeight: "bold" }}>After:</Text>
      <Text style={{ color: "#555", marginBottom: 14 }}>{item.after}</Text>

      <Text style={{ color: "#cc0000", fontWeight: "700", fontSize: 15 }}>
        "{item.quote}"
      </Text>
    </View>
  );

  return (
    <View className="bg-white py-20 w-full items-center">
      <View className="max-w-[1200px] w-full px-6 items-center">
        {/* Badge */}
        <View className="px-5 py-1.5 rounded-full bg-[#EDE6FF] mb-3">
          <Text className="text-sm font-semibold tracking-wider">
            <Text className="text-red-500">TESTI</Text>
            <Text className="text-blue-500">MONIALS</Text>
          </Text>
        </View>

        {/* Heading */}
        <Text className="text-[30px] lg:text-[40px] font-extrabold text-black text-center mb-2">
          “Customer Success Stories”
        </Text>

        <Text className="text-gray-500 text-[18px] text-center max-w-[800px] mb-12">
          See how Biz360 empowers businesses across India with real, measurable
          results.
        </Text>

        {/* ✅ Web Auto Slider */}
        {isWeb ? (
          <Animated.View
            style={{
              flexDirection: "row",
              transform: [{ translateX: slideAnim }],
            }}
          >
            {getSlice().map((item, i) => renderCard(item, i))}
          </Animated.View>
        ) : (
          // ✅ Mobile Centered Carousel
          <Carousel
            width={width}
            height={300}
            data={testimonials}
            autoPlay
            loop
            scrollAnimationDuration={850}
            renderItem={({ item }) => (
              <View style={{ width: width, alignItems: "center" }}>
                {renderCard(item, item.id)}
              </View>
            )}
          />
        )}
      </View>
    </View>
  );
};

export default TestimonialsSectionSlider1;
