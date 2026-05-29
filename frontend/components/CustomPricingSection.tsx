import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  Platform,
  View,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";

interface PricingSectionProps {
  logos: string[];
}

const { width } = Dimensions.get("window");
const GAP = 30;
const visibleLogos = width > 1200 ? 6 : width > 900 ? 4 : width > 600 ? 3 : 2;

const CustomPricingSection: React.FC<PricingSectionProps> = ({ logos }) => {
  const isWeb = Platform.OS === "web";

  // Auto Slide State
  const [start, setStart] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const logoWidth = (width - (visibleLogos + 1) * GAP) / visibleLogos;

  const getSlice = () => {
    let arr = [];
    for (let i = 0; i < visibleLogos; i++) {
      arr.push(logos[(start + i) % logos.length]);
    }
    return arr;
  };

  const animateSlide = () => {
    slideAnim.setValue(logoWidth + GAP);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 550,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    if (!isWeb) return;
    const interval = setInterval(() => {
      setStart((prev) => {
        animateSlide();
        return (prev + 1) % logos.length;
      });
    }, 2200);
    return () => clearInterval(interval);
  }, [isWeb, logos.length]);

  const renderLogo = (logo: any, i: number) => (
    <View
      key={i}
      style={{
        width: logoWidth,
        marginRight: GAP,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Image
        source={logo}
        resizeMode="contain"
        style={{
          width: "100%",
          height: 50,
        }}
      />
    </View>
  );

  return (
    <View className="bg-[#071a33] py-12 w-full items-center">
      {/* ✅ Centered Container with max width */}
      <View className="w-full max-w-[1200px] px-6 lg:px-12 xl:px-24 items-center">
        {/* ✅ WEB Slider */}
        {isWeb ? (
          <Animated.View
            style={{
              flexDirection: "row",
              transform: [{ translateX: slideAnim }],
            }}
          >
            {getSlice().map((logo, i) => renderLogo(logo, i))}
          </Animated.View>
        ) : (
          /* ✅ Mobile Carousel */
          <Carousel
            width={width}
            height={70}
            data={logos}
            autoPlay
            loop
            scrollAnimationDuration={900}
            renderItem={({ item }: any) => (
              <View className="items-center px-4">
                <Image
                  source={item}
                  resizeMode="contain"
                  style={{
                    width: width / 2,
                    height: 60,
                  }}
                />
              </View>
            )}
          />
        )}
      </View>
    </View>
  );
};

export default CustomPricingSection;
