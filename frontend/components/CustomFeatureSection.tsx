import { styles } from "@/utility/siteConfig";
import { FontAwesome5 } from "@expo/vector-icons";
import React from "react";
import { Image, Platform, Text, View } from "react-native";

interface FeatureSectionProps {
  title: string;
  subtitle?: string;
  desc: string;
  benefits: string[];
  image: any;
  imagePosition?: "left" | "right";
  iconName?: string;
  iconColorHex?: string;
  iconBgClass?: string;
  iconBorderClass?: string;
  containerBgClass?: string;
}

const CustomFeatureSection: React.FC<FeatureSectionProps> = ({
  title,
  subtitle,
  desc,
  benefits,
  image,
  imagePosition = "right",
  iconName = "store",
  iconColorHex = "#B52020",
  iconBgClass = "bg-red-50",
  iconBorderClass = "border-red-100",
  containerBgClass = "bg-slate-50",
}) => {
  const isRightImage = imagePosition === "right";

  const TextSection = () => (
    <View className="flex-1 w-full lg:pr-8">
      {/* TITLE WITH ICON BADGE */}
      <View className="flex-row items-center mb-5">
        <View
          className={`w-14 h-14 rounded-2xl flex items-center justify-center mr-4 shadow-sm border ${iconBgClass} ${iconBorderClass}`}
        >
          <FontAwesome5 name={iconName} size={22} color={iconColorHex} solid />
        </View>

        <Text
          className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tight flex-1"
          style={{ lineHeight: Platform.OS === "ios" ? 40 : 44 }}
        >
          {subtitle}
        </Text>
      </View>

      {/* DESCRIPTION */}
      <Text className="text-slate-600 text-sm font-medium leading-relaxed mb-6">
        {desc}
      </Text>

      {/* BENEFITS CARD (Exactly like HTML) */}
      <View className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        {benefits.map((b, i) => (
          <View
            key={i}
            className={`flex-row items-start ${
              i !== benefits.length - 1 ? "mb-4" : ""
            }`}
          >
            <View className="mt-1 bg-emerald-50 rounded-full p-1.5 mr-3">
              <FontAwesome5 name="check" size={10} color="#10b981" solid />
            </View>

            <Text className="text-sm text-slate-700 font-semibold leading-snug flex-1">
              {b}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );

  const ImageSection = () => (
    <View className="flex-1 w-full items-center mt-12 lg:mt-0">
      <View
        className="w-full rounded-[2rem] overflow-hidden shadow-2xl"
        style={{
          // React Native specific shadows for the 'shadow-2xl' feel
          elevation: 15,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 15 },
          shadowOpacity: 0.15,
          shadowRadius: 25,
          backgroundColor: "white",
        }}
      >
        <Image
          source={{
            uri: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
          }}
          resizeMode="cover"
          className="w-full h-[350px] lg:h-[500px]"
        />
      </View>
    </View>
  );

  return (
    <View
      className={`w-full py-20 border-t border-slate-200 items-center ${containerBgClass}`}
    >
      <View style={styles.heroBadge}>
        <FontAwesome5 name="bolt" size={10} color="#B52020" />
        <Text style={styles.heroBadgeText}>{title}</Text>
      </View>
      <View className="max-w-7xl mx-auto px-6 w-full flex-col lg:flex-row items-center justify-between gap-0 lg:gap-16">
        {isRightImage ? (
          <>
            <TextSection />
            <ImageSection />
          </>
        ) : (
          <>
            <ImageSection />
            <TextSection />
          </>
        )}
      </View>
    </View>
  );
};

export default CustomFeatureSection;
