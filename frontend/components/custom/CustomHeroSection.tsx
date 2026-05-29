import { styles } from "@/utility/siteConfig";
import {
    FontAwesome,
    FontAwesome5,
    FontAwesome6,
    Ionicons,
} from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";

type ButtonProps = {
  label: string;
  onPress?: () => void;
  backgroundColor?: string;
  textColor?: string;
};

type FloatingIcon = {
  lib: "FontAwesome" | "FontAwesome5" | "FontAwesome6" | "Ionicons";
  name: string;
  color: string;
  size?: number;
  style: any;
};

export type CustomHeroSectionProps = {
  badgeText: string;
  titleLines: string[];
  titleHighlight: string;
  titleEnd?: string;
  subtitle: string;
  primaryButton?: ButtonProps;
  secondaryButton?: ButtonProps;
  floatingIcons?: FloatingIcon[];
};

const IconRenderer = ({ icon }: { icon: FloatingIcon }) => {
  const IconLib =
    icon.lib === "FontAwesome"
      ? FontAwesome
      : icon.lib === "FontAwesome5"
        ? FontAwesome5
        : icon.lib === "FontAwesome6"
          ? FontAwesome6
          : Ionicons;

  return (
    <View className="animate-bounce" style={[icon.style, { opacity: 0.15 }]}>
      <IconLib
        name={icon.name as any}
        size={icon.size || 60}
        color={icon.color}
      />
    </View>
  );
};

const CustomHeroSection = ({
  badgeText,
  titleLines,
  titleHighlight,
  titleEnd,
  subtitle,
  primaryButton,
  secondaryButton,
  floatingIcons = [],
}: CustomHeroSectionProps) => {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1, backgroundColor: "#f8fafc" }}
    >
      <LinearGradient
        colors={["#f8fafc", "#efdedf"]}
        start={{ x: 0.3, y: 0.3 }}
        end={{ x: 1, y: 1 }}
        className="absolute -top-0 -right-0 w-full h-full"
      />

      <View
        className="flex-1 justify-center items-center"
        style={styles.heroSection}
      >
        <LinearGradient
          colors={["#f8fafc", "#efdedf"]}
          start={{ x: 0.3, y: 0.3 }}
          end={{ x: 1, y: 1 }}
          className="absolute -top-0 -right-0 w-full h-full"
        />

        {/* Floating icons */}
        {floatingIcons.map((icon, i) => (
          <IconRenderer key={i} icon={icon} />
        ))}

        {/* Badge */}
        <View style={styles.heroBadge}>
          <FontAwesome5 name="layer-group" size={10} color="#B52020" />
          <Text style={styles.heroBadgeText}>{badgeText}</Text>
        </View>

        {/* Title */}
        <Text style={styles.heroTitle}>
          {/* First line */}
          {titleLines[0]}
          {"\n"}
          {/* Second line + highlight in SAME line */}
          {titleLines[1]}{" "}
          <Text style={styles.heroTitleAccent}>{titleHighlight}</Text>
          {titleEnd ? ` ${titleEnd}` : ""}
        </Text>

        {/* Subtitle */}
        <Text style={styles.heroSub}>{subtitle}</Text>

        {/* Buttons */}
        <View style={styles.heroButtons}>
          {primaryButton && (
            <TouchableOpacity
              onPress={primaryButton.onPress}
              style={[
                styles.primaryBtn,
                { backgroundColor: primaryButton.backgroundColor || "#0C477C" },
              ]}
            >
              <Text
                style={[
                  styles.primaryBtnText,
                  { color: primaryButton.textColor || "#fff" },
                ]}
              >
                {primaryButton.label}
              </Text>
            </TouchableOpacity>
          )}

          {secondaryButton && (
            <TouchableOpacity
              onPress={secondaryButton.onPress}
              style={styles.secondaryBtn}
            >
              <Text style={styles.secondaryBtnText}>
                {secondaryButton.label}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </ScrollView>
  );
};

export default CustomHeroSection;
