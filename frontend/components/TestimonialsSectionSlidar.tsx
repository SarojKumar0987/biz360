import user4 from "@/assets/images/user-ankit.png";
import user5 from "@/assets/images/user-priya.png";
import user2 from "@/assets/images/user-ravi.png";
import user1 from "@/assets/images/user-ravindra.png";
import user3 from "@/assets/images/user-sushil.png";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  Platform,
  Text,
  View,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";

const { width } = Dimensions.get("window");
const gap = 20;
const webVisible = 3;
const itemWidth = (width - (webVisible + 1) * gap) / webVisible;

const testimonials = [
  {
    id: 1,
    name: "Ravindra Tiwari",
    position: "Founder, FutureTech Enterprises, Uttar Pradesh",
    image: user1,
    title: "Reliable and Cost-Effective Financing Options",
    text: "The 'Buy Now, Pay Later' option from Biz360 has allowed us to expand our business without immediate financial pressure. The flexible payment terms and business financing options have made managing cash flow much easier.",
  },
  {
    id: 2,
    name: "Ravi Patel",
    position: "CEO, TechnoEquip Solutions, Gujarat",
    image: user2,
    title: "A Game Changer for Our Business!",
    text: "Biz360 has completely transformed our sourcing process. Their network of verified vendors helped us save time and costs, and the flexible financing options allowed us to scale quickly without stressing our cash flow. We’ve seen consistent growth since partnering with Biz360!",
  },
  {
    id: 3,
    name: "Sushil Yadav",
    position: "Procurement Manager, IndoMart Traders, Madhya Pradesh",
    image: user3,
    title: "Seamless and Secure Transactions",
    text: "We were initially worried about the security of online payments, but Biz360’s encrypted payment gateways and transparent communication channels have given us the confidence to conduct transactions without any risk. The customer support team is also highly responsive!",
  },
  {
    id: 4,
    name: "Ankit Sharma",
    position: "Operations Head, Prime Industrial Supplies, Uttar Pradesh",
    image: user4,
    title: "A One-Stop-Shop for All Our Needs",
    text: "From bulk buying discounts to smart inventory management tools, Biz360 has made managing our supply chain so much easier. The AI-powered features have saved us hours of work and helped us find the best deals across categories.",
  },
  {
    id: 5,
    name: "Priya Desai",
    position: "Sales Director, Vibrant Trading Co., Gujarat",
    image: user5,
    title: "Excellent Support and User Experience",
    text: "The platform is easy to use and offers a comprehensive set of tools. The smart search feature helped us quickly find the products we needed, and the automated invoicing and tracking have simplified our operations. Biz360 is a true partner!",
  },
];

const CARD_WIDTH = 320;
const GAP = 20;
const visibleCards = width > 1200 ? 3 : width > 900 ? 2 : 1;

const TestimonialsSectionSlidar = () => {
  const isWeb = Platform.OS === "web";
  // const { flatRef } = useCarousel(testimonials.length, itemWidth, gap, true);

  // Web Slider State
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
    }, 2500);
    return () => clearInterval(interval);
  }, [isWeb]);

  const renderCard = (item: any, key: number) => (
    <View
      key={key}
      style={{
        width: Platform.OS === "web" ? CARD_WIDTH : width * 0.85,
        minHeight: 380,
        alignSelf: "center",
        marginRight: Platform.OS === "web" ? GAP : 0,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 20,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
        borderColor: "rgba(255,255,255,0.08)",
        justifyContent: "space-between",
      }}
    >
      <View
        style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}
      >
        <Image
          source={item.image}
          style={{ width: 60, height: 60, borderRadius: 50, marginRight: 10 }}
        />
      </View>

      <Text
        style={{
          fontSize: 18,
          fontWeight: "bold",
          color: "#000",
          marginBottom: 6,
        }}
      >
        {item.title}
      </Text>

      <Text
        style={{
          color: "#666",
          fontSize: 14,
          lineHeight: 20,
          marginBottom: 16,
        }}
      >
        {item.text}
      </Text>

      <Text style={{ fontSize: 16, fontWeight: "bold", color: "#000" }}>
        {item.name}
      </Text>
      <Text style={{ fontSize: 12, color: "#777" }}>{item.position}</Text>
    </View>
  );

  return (
    <View className="bg-[#020F2F] py-12 items-center w-full">
      <View className="w-full max-w-[1100px] items-center">
        {/* Heading */}
        {/* <View className="px-5 py-1.5 rounded-full bg-[#EDE6FF] mb-3">
          <Text className="text-sm font-semibold tracking-wider">
            <Text className="text-red-500">TESTI</Text>
            <Text className="text-blue-500">MONIALS</Text>
          </Text>
        </View> */}

        {/* Badge */}
        <View
          style={{
            paddingHorizontal: 18,
            paddingVertical: 8,
            borderRadius: 40,
            backgroundColor: "#EDE6FF",
            borderWidth: 1,
            borderColor: "rgba(255,0,0,0.15)",
            marginBottom: 16,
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

        {/* <Text className="text-2xl font-extrabold text-black text-center mb-3">
          What Our Clients Say About Us
        </Text> */}

        <Text
          style={{
            color: "#fff",
            fontSize: width > 900 ? 52 : 34,
            fontWeight: "800",
            textAlign: "center",
          }}
        >
          What Our Clients Say{" "}
          <Text style={{ color: "#DC2626" }}>About Us</Text>
        </Text>

        <Text className="text-[#fff] text-center text-base px-6 mb-10 max-w-2xl">
          At Biz360, we’re proud of the positive impact we’ve had on businesses
          across industries. But don’t just take our word for it — hear directly
          from our satisfied clients who’ve experienced seamless transactions,
          cost savings, and growth by partnering with us.
        </Text>

        {/* ✅ WEB SLIDER */}
        {isWeb ? (
          <View style={{ alignItems: "center" }}>
            <Animated.View
              style={{
                flexDirection: "row",
                transform: [{ translateX: slideAnim }],
              }}
            >
              {getSlice().map((item, i) => renderCard(item, i))}
            </Animated.View>

            {/* Dots */}
            <View style={{ flexDirection: "row", marginTop: 14 }}>
              {testimonials.map((_, index) => (
                <View
                  key={index}
                  style={{
                    width: start === index ? 10 : 7,
                    height: start === index ? 10 : 7,
                    borderRadius: 10,
                    marginHorizontal: 5,
                    backgroundColor: start === index ? "#ff7b00" : "#bbb",
                  }}
                />
              ))}
            </View>
          </View>
        ) : (
          /* ✅ Mobile Carousel unchanged */
          <Carousel
            width={width}
            height={Platform.OS === "web" ? 350 : 400}
            data={testimonials}
            autoPlay
            loop
            scrollAnimationDuration={900}
            renderItem={({ item }) => renderCard(item, item.id)}
          />
        )}
      </View>
    </View>
  );
};

export default TestimonialsSectionSlidar;
