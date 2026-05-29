import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    Easing,
    Platform,
    Pressable,
    Text,
    View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import Carousel from "react-native-reanimated-carousel";

const { width } = Dimensions.get("window");

const testimonials = [
  {
    id: 1,
    name: "Neha Verma",
    company: "VERMA AGRO",
    initials: "NV",
    text: `"We now manage orders, invoicing, and payments from one platform. Procurement is highly efficient."`,
  },
  {
    id: 2,
    name: "Rohit Jain",
    company: "JAIN INDUSTRIAL",
    initials: "RJ",
    text: `"Access to working capital quickly and trading with verified partners has transformed how we operate."`,
  },
  {
    id: 3,
    name: "Amit Sharma",
    company: "SHARMA TRADERS",
    initials: "AS",
    text: `"The dashboard and automation tools saved our team countless hours every month."`,
  },
  {
    id: 4,
    name: "Priya Singh",
    company: "SINGH EXPORTS",
    initials: "PS",
    text: `"Managing inventory and supplier communication has become much easier with Biz360."`,
  },
];

const CARD_WIDTH = width > 1200 ? 500 : width > 900 ? 420 : width * 0.85;

const TestimonialsSection = () => {
  const isWeb = Platform.OS === "web";

  const [activeIndex, setActiveIndex] = useState(0);

  const slideAnim = useRef(new Animated.Value(0)).current;

  // AUTO SLIDER FOR WEB
  useEffect(() => {
    if (!isWeb) return;

    const interval = setInterval(() => {
      nextSlide();
    }, 3500);

    return () => clearInterval(interval);
  }, [activeIndex]);

  const nextSlide = () => {
    const next = (activeIndex + 1) % testimonials.length;

    Animated.timing(slideAnim, {
      toValue: -next * (CARD_WIDTH + 30),
      duration: 700,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();

    setActiveIndex(next);
  };

  const prevSlide = () => {
    const prev = activeIndex === 0 ? testimonials.length - 1 : activeIndex - 1;

    Animated.timing(slideAnim, {
      toValue: -prev * (CARD_WIDTH + 30),
      duration: 700,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();

    setActiveIndex(prev);
  };

  const renderStars = () => {
    return (
      <Text
        style={{
          color: "#FFC62A",
          fontSize: 18,
          marginBottom: 20,
        }}
      >
        ★★★★★
      </Text>
    );
  };

  const renderCard = (item: any) => (
    <View
      key={item.id}
      style={{
        width: CARD_WIDTH,
        backgroundColor: "#16233B",
        borderRadius: 18,
        padding: 32,
        marginRight: 30,
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.08)",
        justifyContent: "space-between",
      }}
    >
      {renderStars()}

      <Text
        style={{
          color: "#F1F5F9",
          fontSize: 18,
          lineHeight: 34,
          fontStyle: "italic",
          marginBottom: 34,
        }}
      >
        {item.text}
      </Text>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        {/* Avatar */}
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 50,
            backgroundColor: "#44526C",
            alignItems: "center",
            justifyContent: "center",
            marginRight: 14,
          }}
        >
          <Text
            style={{
              color: "#fff",
              fontWeight: "700",
              fontSize: 18,
            }}
          >
            {item.initials}
          </Text>
        </View>

        {/* Info */}
        <View>
          <Text
            style={{
              color: "#fff",
              fontSize: 17,
              fontWeight: "700",
              marginBottom: 4,
            }}
          >
            {item.name}
          </Text>

          <Text
            style={{
              color: "#3B82F6",
              fontSize: 14,
              fontWeight: "500",
            }}
          >
            {item.company}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View
      style={{
        backgroundColor: "#020F2F",
        paddingVertical: 90,
        overflow: "hidden",
      }}
    >
      {/* TOP */}
      <View
        style={{
          alignItems: "center",
          marginBottom: 60,
        }}
      >
        {/* Badge */}
        <View
          style={{
            paddingHorizontal: 18,
            paddingVertical: 8,
            borderRadius: 40,
            backgroundColor: "rgba(255,0,0,0.08)",
            borderWidth: 1,
            borderColor: "rgba(255,0,0,0.15)",
            marginBottom: 24,
          }}
        >
          <Text
            style={{
              color: "#EF4444",
              fontWeight: "700",
              letterSpacing: 1.5,
              fontSize: 12,
            }}
          >
            ❝ CLIENT TESTIMONIALS
          </Text>
        </View>

        {/* Heading */}
        <Text
          style={{
            color: "#fff",
            fontSize: width > 900 ? 52 : 34,
            fontWeight: "800",
            textAlign: "center",
          }}
        >
          Trusted by <Text style={{ color: "#DC2626" }}>Industry Leaders</Text>
        </Text>
      </View>

      {/* SLIDER AREA */}
      {isWeb ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* LEFT BUTTON */}
          <Pressable
            onPress={prevSlide}
            style={{
              width: 48,
              height: 48,
              borderRadius: 50,
              backgroundColor: "#fff",
              alignItems: "center",
              justifyContent: "center",
              position: "absolute",
              left: width > 1200 ? 80 : 20,
              zIndex: 10,
            }}
          >
            <Ionicons name="chevron-back" size={24} color="#0F172A" />
          </Pressable>

          {/* SLIDER */}
          <View
            style={{
              width: width > 1200 ? CARD_WIDTH * 2 + 30 : CARD_WIDTH,
              overflow: "hidden",
            }}
          >
            <Animated.View
              style={{
                flexDirection: "row",
                transform: [{ translateX: slideAnim }],
              }}
            >
              {testimonials.map((item) => renderCard(item))}
            </Animated.View>
          </View>

          {/* RIGHT BUTTON */}
          <Pressable
            onPress={nextSlide}
            style={{
              width: 48,
              height: 48,
              borderRadius: 50,
              backgroundColor: "#fff",
              alignItems: "center",
              justifyContent: "center",
              position: "absolute",
              right: width > 1200 ? 80 : 20,
              zIndex: 10,
            }}
          >
            <Ionicons name="chevron-forward" size={24} color="#0F172A" />
          </Pressable>
        </View>
      ) : (
        <Carousel
          loop
          autoPlay
          width={width}
          height={350}
          data={testimonials}
          scrollAnimationDuration={900}
          renderItem={({ item }) => (
            <View
              style={{
                alignItems: "center",
              }}
            >
              {renderCard(item)}
            </View>
          )}
        />
      )}
    </View>
  );
};

export default TestimonialsSection;
