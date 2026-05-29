import { styles } from "@/utility/siteConfig";
import {
  FontAwesome,
  FontAwesome5,
  FontAwesome6,
  Ionicons,
} from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import dashboardImg from "../assets/images/biz360/dashboard.png";

const stats = [
  {
    icon: "cart",
    title: "15,000+Buyers",
    sub: "VERIFIED ACTIVE NETWORK",
  },
  {
    icon: "time",
    title: "48-Hr Payouts",
    sub: "VIA INVOICE FINANCING",
  },
  {
    icon: "shield-checkmark",
    title: "100% Verified",
    sub: "TRUSTED BUYER NETWORK",
  },
  {
    icon: "trending-up",
    title: "₹10,000+ Cr",
    sub: "INVOICES PROCESSED",
  },
  {
    icon: "git-network",
    title: "Secure Infra",
    sub: "BHARAT CONNECT",
  },
];

const floatingCards = [
  {
    title: "New RFQ Received",
    amount: "500 Units",
    status: "ACTIVE",
    color: "#2563eb",
    top: -20,
    left: -20,
  },
  {
    title: "Invoice Generated",
    amount: "₹1,20,000",
    status: "PENDING",
    color: "#f59e0b",
    top: -20,
    right: -20,
  },
  {
    title: "Payment Received",
    amount: "₹1,20,000",
    status: "SUCCESS",
    color: "#10b981",
    bottom: -20,
    left: -20,
  },
  {
    title: "Financing Approved",
    amount: "₹95,000",
    status: "APPROVED",
    color: "#dc2626",
    bottom: -20,
    right: -20,
  },
];

const HeroSection = () => {
  const screenHeight = Dimensions.get("window").height;

  const useFloatAnimation = (duration: any, reverse = false) => {
    const anim = useRef(new Animated.Value(0)).current;
    useEffect(() => {
      const sequence = [
        Animated.timing(anim, {
          toValue: 1,
          duration: duration / 2,
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: duration / 2,
          useNativeDriver: true,
        }),
      ];
      Animated.loop(
        Animated.sequence(reverse ? sequence.reverse() : sequence),
      ).start();
    }, [anim, duration, reverse]);

    return anim.interpolate({ inputRange: [0, 1], outputRange: [0, -15] });
  };

  const floatSlow = useFloatAnimation(8000);
  const floatMed = useFloatAnimation(6000, true);
  const floatFast = useFloatAnimation(5000);

  const { width } = Dimensions.get("window");

  const isMobile = width < 768;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        flexGrow: 1,
        backgroundColor: "#f8fafc",
      }}
    >
      <LinearGradient
        colors={["#f8fafc", "#efdedf"]}
        start={{ x: 0.3, y: 0.3 }}
        end={{ x: 1, y: 1 }}
        className="absolute -top-0 -right-0 w-full h-full"
      />
      {/* MAIN HERO */}
      <View
        className="bg-gradient-to-r from-slate-100 to-white dark:from-blue-500"
        style={styles.heroSection}
      >
        <LinearGradient
          colors={["#f8fafc", "#efdedf"]}
          start={{ x: 0.3, y: 0.3 }}
          end={{ x: 1, y: 1 }}
          className="absolute -top-0 -right-0 w-full h-full"
        />
        <View style={styles.heroBadge}>
          <FontAwesome5 name="bolt" size={10} color="#B52020" />
          <Text style={styles.heroBadgeText}>
            UNIFIED B2B GROWTH PLATFORM FOR SUPPLIERS
          </Text>
        </View>
        {/* FLOATING ICONS BG */}

        {/* Top Right */}
        <View className="absolute top-40 right-20 animate-bounce opacity-[0.15]">
          <FontAwesome5 name="shield-alt" size={60} color="#94a3b8" />
        </View>

        {/* Top Left */}
        <View className="absolute top-20 left-20 animate-bounce opacity-[0.15]">
          <FontAwesome name="pie-chart" size={60} color="#94a3b8" />
        </View>

        {/* Bottom Left */}
        <View className="absolute bottom-20 left-10 animate-bounce opacity-[0.15]">
          <Ionicons name="trending-up" size={60} color="#94a3b8" />
        </View>

        {/* Bottom Right */}
        <View className="absolute bottom-20 right-10 animate-bounce opacity-[0.15]">
          <FontAwesome6 name="boxes-packing" size={60} color="#94a3b8" />
        </View>

        {/* Center Faded */}
        <View className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20 animate-bounce">
          <Ionicons name="business" size={160} color="#94a3b8" />
        </View>
        <Text style={styles.heroTitle}>
          Reimagining B2B E commerce {"\n"}
          for a <Text style={styles.heroTitleAccent}>Digital First</Text> World
        </Text>
        <Text style={styles.heroSub}>
          We are the growth engine for Manufacturers, Wholesalers and Brands -
          helping them acquire more demand, access capital and scale profitably.
        </Text>

        <View style={styles.heroButtons}>
          <TouchableOpacity style={styles.primaryBtn}>
            <Text style={styles.primaryBtnText}>Launch Your Storefront</Text>
            <FontAwesome5
              name="arrow-right"
              size={14}
              color="#fff"
              style={{ marginLeft: 8 }}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn}>
            <Text style={styles.secondaryBtnText}>Explore Platform</Text>
            <FontAwesome5
              name="arrow-right"
              size={14}
              color="#334155"
              style={{ marginLeft: 8 }}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.heroFeatures}>
          <Text style={styles.heroFeatureText}>
            <FontAwesome5 name="clock" color="#10b981" /> Live in 10 mins
          </Text>
          <Text style={styles.heroFeatureText}> | </Text>
          <Text style={styles.heroFeatureText}>
            <FontAwesome5 name="tag" color="#10b981" /> Zero setup fees
          </Text>
          <Text style={styles.heroFeatureText}> | </Text>
          <Text style={styles.heroFeatureText}>
            <FontAwesome5 name="shield-check" color="#10b981" /> 100% Verified
          </Text>
        </View>

        {/* DASHBOARD IMAGE & FLOATING GLASS CARDS */}
        <View style={styles.dashboardImageContainer}>
          <Image
            source={dashboardImg}
            style={styles.dashboardImage}
            resizeMode="contain"
          />

          {/* Glass Card 1 (Active RFQ) */}
          {width > 768 && (
            <Animated.View
              style={[
                styles.glassCard,
                styles.glassCardTopLeft,
                { transform: [{ translateY: floatSlow }] },
              ]}
            >
              <View style={styles.glassCardHeader}>
                <View style={[styles.iconBox, { backgroundColor: "#eff6ff" }]}>
                  <FontAwesome5 name="inbox" size={12} color="#0C477C" />
                </View>
                <Text
                  style={[
                    styles.statusBadge,
                    { backgroundColor: "#dbeafe", color: "#0C477C" },
                  ]}
                >
                  ACTIVE
                </Text>
              </View>
              <Text style={styles.glassCardTitle}>New RFQ Received</Text>
              <View style={styles.glassCardRow}>
                <Text style={styles.rowLabel}>Product:</Text>
                <Text style={styles.rowValue}>Steel Rods</Text>
              </View>
              <View style={styles.glassCardRow}>
                <Text style={styles.rowLabel}>Qty:</Text>
                <Text style={styles.rowValue}>500 Units</Text>
              </View>
              <View style={styles.glassCardRow}>
                <Text style={styles.rowLabel}>Buyer:</Text>
                <Text
                  style={[
                    styles.rowValue,
                    { color: "#059669", fontWeight: "bold" },
                  ]}
                >
                  Verified
                </Text>
              </View>
            </Animated.View>
          )}

          {/* Glass Card 2 (Invoice) */}
          {width > 768 && (
            <Animated.View
              style={[
                styles.glassCard,
                styles.glassCardTopRight,
                {
                  transform: [{ translateY: floatFast }],
                  borderLeftColor: "#f59e0b",
                },
              ]}
            >
              <View style={styles.glassCardHeader}>
                <View style={[styles.iconBox, { backgroundColor: "#fffbeb" }]}>
                  <FontAwesome5 name="file-invoice" size={12} color="#d97706" />
                </View>
                <Text
                  style={[
                    styles.statusBadge,
                    { backgroundColor: "#fef3c7", color: "#b45309" },
                  ]}
                >
                  PENDING
                </Text>
              </View>
              <Text style={styles.glassCardTitle}>Invoice Generated</Text>
              <View style={styles.glassCardRow}>
                <Text style={styles.rowValueLite}>No: INV-2045</Text>
                <Text style={styles.rowValueLite}>Due: 15 Apr</Text>
              </View>
              <Text style={styles.glassCardAmount}>₹1,20,000</Text>
            </Animated.View>
          )}

          {/* Glass Card 3 (Payment) */}
          {width > 768 && (
            <Animated.View
              style={[
                styles.glassCard,
                styles.glassCardBottomLeft,
                {
                  transform: [{ translateY: floatMed }],
                  borderLeftColor: "#10b981",
                },
              ]}
            >
              <View style={styles.glassCardHeader}>
                <View style={[styles.iconBox, { backgroundColor: "#ecfdf5" }]}>
                  <FontAwesome5
                    name="money-bill-wave"
                    size={12}
                    color="#059669"
                  />
                </View>
                <Text
                  style={[
                    styles.statusBadge,
                    { backgroundColor: "#d1fae5", color: "#047857" },
                  ]}
                >
                  SUCCESS
                </Text>
              </View>
              <Text style={styles.glassCardTitle}>Payment Received</Text>
              <Text style={styles.rowValueLite}>
                <FontAwesome5 name="bolt" color="#fbbf24" size={8} /> Bharat
                Connect
              </Text>
              <Text style={[styles.glassCardAmount, { color: "#059669" }]}>
                ₹1,20,000
              </Text>
            </Animated.View>
          )}

          {/* Glass Card 4 (Financing) */}
          {width > 768 && (
            <Animated.View
              style={[
                styles.glassCard,
                styles.glassCardBottomRight,
                {
                  transform: [{ translateY: floatSlow }],
                  borderLeftColor: "#B52020",
                },
              ]}
            >
              <View style={styles.glassCardHeader}>
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: "rgba(181, 32, 32, 0.1)" },
                  ]}
                >
                  <FontAwesome5 name="university" size={12} color="#B52020" />
                </View>
                <Text
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor: "rgba(181, 32, 32, 0.1)",
                      color: "#B52020",
                    },
                  ]}
                >
                  APPROVED
                </Text>
              </View>
              <Text style={styles.glassCardTitle}>Financing Approved</Text>
              <Text style={styles.rowValueLite}>Provider: NBFC Partner</Text>
              <Text style={[styles.glassCardAmount, { color: "#B52020" }]}>
                ₹95,000
              </Text>
            </Animated.View>
          )}
        </View>
      </View>

      {/* BOTTOM STATS SECTION */}
      <View className="px-4 -mt-8 mb-20 items-center">
        <View
          className="w-full max-w-[1180px] overflow-hidden rounded-[28px]"
          style={{
            shadowColor: "#0C477C",
            shadowOpacity: 0.3,
            shadowRadius: 20,
            elevation: 12,
          }}
        >
          <LinearGradient
            colors={["#0C477C", "#0a3b67"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              paddingVertical: 20,
              paddingHorizontal: 8,
            }}
          >
            <View className="flex-row flex-wrap">
              {stats.map((item, index) => {
                const isLastOdd =
                  isMobile &&
                  stats.length % 2 !== 0 &&
                  index === stats.length - 1;

                return (
                  <View
                    key={index}
                    className="items-center justify-center py-6 px-4"
                    style={{
                      width: isMobile ? (isLastOdd ? "100%" : "50%") : "20%",

                      borderRightWidth: isMobile
                        ? index % 2 === 0 && !isLastOdd
                          ? 1
                          : 0
                        : index !== stats.length - 1
                          ? 1
                          : 0,

                      borderBottomWidth: isMobile
                        ? index < stats.length - 1
                          ? 1
                          : 0
                        : 0,

                      borderColor: "rgba(255,255,255,0.1)",
                    }}
                  >
                    {/* ICON */}
                    <Ionicons
                      name={item.icon as any}
                      size={24}
                      color="#ff6b6b"
                    />

                    {/* TITLE */}
                    <Text
                      className="text-white font-extrabold text-center mt-3"
                      style={{
                        fontSize: isMobile ? 18 : 22,
                        lineHeight: isMobile ? 24 : 30,
                      }}
                    >
                      {item.title}
                    </Text>

                    {/* SUBTEXT */}
                    <Text
                      className="text-[#b7d1ef] font-bold text-center mt-2"
                      style={{
                        fontSize: isMobile ? 9 : 11,
                        letterSpacing: 1.2,
                      }}
                    >
                      {item.sub}
                    </Text>
                  </View>
                );
              })}
            </View>
          </LinearGradient>
        </View>
      </View>
    </ScrollView>
  );
};

export default HeroSection;
