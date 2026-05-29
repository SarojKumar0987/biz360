import { FontAwesome5 } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    Image,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const { width } = Dimensions.get("window");

// --- Custom Animation Hooks ---

// Hook for floating animation (up and down)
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

// Hook for pulsing animation (scale up and slight translate)
const usePulseAnimation = (delay = 0) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    }, delay);
  }, [anim, delay]);

  return {
    scale: anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] }),
    translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }),
  };
};

// Hook for the expanding ripple circles in the About section
const useRippleAnimation = (delay = 0) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    setTimeout(() => {
      Animated.loop(
        Animated.timing(anim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
      ).start();
    }, delay);
  }, [anim, delay]);

  return {
    scale: anim.interpolate({ inputRange: [0, 1], outputRange: [1, 4] }),
    opacity: anim.interpolate({
      inputRange: [0, 0.8, 1],
      outputRange: [0.8, 0.4, 0],
    }),
  };
};

export default function App() {
  const [activeTab, setActiveTab] = useState("prog1");

  // Animation instances
  const floatSlow = useFloatAnimation(8000);
  const floatMed = useFloatAnimation(6000, true);
  const floatFast = useFloatAnimation(5000);

  const pulse1 = usePulseAnimation(0);
  const pulse2 = usePulseAnimation(200);
  const pulse3 = usePulseAnimation(400);
  const pulse4 = usePulseAnimation(600);
  const pulse5 = usePulseAnimation(800);

  const ripple1 = useRippleAnimation(0);
  const ripple2 = useRippleAnimation(1000);

  const programs: any = {
    prog1: {
      title: "Marketplace Programs",
      desc: "Discover verified buyers and suppliers across India with AI-powered matching.",
      img: "https://cedcommerce.com/blog/wp-content/uploads/2020/09/Twitter-create-an-online-marketplace.jpg",
    },
    prog2: {
      title: "Financing Programs",
      desc: "Turn unpaid invoices into instant cash. Partner with leading NBFCs seamlessly.",
      img: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80",
    },
    prog3: {
      title: "Promotions & Offers",
      desc: "Create volume-based discounts and custom pricing structures.",
      img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80",
    },
    prog4: {
      title: "Supply Chain Networks",
      desc: "Map your distributors and vendors for seamless PO-to-Invoice matching.",
      img: "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=800&q=80",
    },
    prog5: {
      title: "Custom Private Networks",
      desc: "Build an invite-only trading ecosystem for your exclusive partners.",
      img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    },
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8fafc" />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <TouchableOpacity style={styles.logoContainer}>
            <FontAwesome5 name="shapes" size={20} color="#B52020" />
            <Text style={styles.logoText}>Biz360</Text>
          </TouchableOpacity>
          <View style={styles.headerNavHiddenOnMobile}>
            <TouchableOpacity>
              <Text style={styles.navLinkText}>Home</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.navLinkText}>Marketplace</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.navLinkText}>Programs</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.navLinkText}>Features</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.navLinkText}>Insights</Text>
            </TouchableOpacity>
            <TouchableOpacity>
              <Text style={styles.navLinkText}>About</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.headerAuth}>
            {width > 768 && (
              <TouchableOpacity>
                <Text style={styles.signInText}>Sign In</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.getStartedBtn}>
              <Text style={styles.getStartedBtnText}>Get Started</Text>
              <FontAwesome5
                name="arrow-right"
                size={12}
                color="#fff"
                style={{ marginLeft: 6 }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* HERO SECTION */}
        <View style={styles.heroSection}>
          <View style={styles.heroBadge}>
            <FontAwesome5 name="bolt" size={10} color="#B52020" />
            <Text style={styles.heroBadgeText}>
              The Unified B2B Growth Engine
            </Text>
          </View>
          <Text style={styles.heroTitle}>
            Reimagining SME Commerce for a{"\n"}
            <Text style={styles.heroTitleAccent}>Digital First</Text> World
          </Text>
          <Text style={styles.heroSub}>
            Biz360 connects verified trade, secure payments, and business
            financing into one powerful B2B SaaS platform—helping enterprises
            reduce risk and scale exponentially.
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
              source={{
                uri: "https://therichpost.com/wp-content/uploads/2023/05/Create-your-own-Admin-Dashboard-Template-with-Reactjs-Html-CSS-1536x751.png",
              }}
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
                  <View
                    style={[styles.iconBox, { backgroundColor: "#eff6ff" }]}
                  >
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
                  <View
                    style={[styles.iconBox, { backgroundColor: "#fffbeb" }]}
                  >
                    <FontAwesome5
                      name="file-invoice"
                      size={12}
                      color="#d97706"
                    />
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
                  <View
                    style={[styles.iconBox, { backgroundColor: "#ecfdf5" }]}
                  >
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

        {/* STATS SECTION (Pulsing Icons) */}
        <View style={styles.statsWrapper}>
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Animated.View
                style={{
                  transform: [
                    { scale: pulse1.scale },
                    { translateY: pulse1.translateY },
                  ],
                }}
              >
                <FontAwesome5
                  name="shopping-cart"
                  size={24}
                  color="#f87171"
                  style={{ marginBottom: 8 }}
                />
              </Animated.View>
              <Text style={styles.statValue}>15,000+ Buyers</Text>
              <Text style={styles.statLabel}>Verified Active Network</Text>
            </View>
            <View style={styles.statBox}>
              <Animated.View
                style={{
                  transform: [
                    { scale: pulse2.scale },
                    { translateY: pulse2.translateY },
                  ],
                }}
              >
                <FontAwesome5
                  name="clock"
                  size={24}
                  color="#f87171"
                  style={{ marginBottom: 8 }}
                />
              </Animated.View>
              <Text style={styles.statValue}>48-Hr Payouts</Text>
              <Text style={styles.statLabel}>Via Invoice Financing</Text>
            </View>
            <View style={styles.statBox}>
              <Animated.View
                style={{
                  transform: [
                    { scale: pulse3.scale },
                    { translateY: pulse3.translateY },
                  ],
                }}
              >
                <FontAwesome5
                  name="id-card"
                  size={24}
                  color="#f87171"
                  style={{ marginBottom: 8 }}
                />
              </Animated.View>
              <Text style={styles.statValue}>100% Verified</Text>
              <Text style={styles.statLabel}>Trusted Buyer Network</Text>
            </View>
            <View style={styles.statBox}>
              <Animated.View
                style={{
                  transform: [
                    { scale: pulse4.scale },
                    { translateY: pulse4.translateY },
                  ],
                }}
              >
                <FontAwesome5
                  name="chart-line"
                  size={24}
                  color="#f87171"
                  style={{ marginBottom: 8 }}
                />
              </Animated.View>
              <Text style={styles.statValue}>₹10,000+ Cr</Text>
              <Text style={styles.statLabel}>Invoices Processed</Text>
            </View>
            {width > 768 && (
              <View style={styles.statBox}>
                <Animated.View
                  style={{
                    transform: [
                      { scale: pulse5.scale },
                      { translateY: pulse5.translateY },
                    ],
                  }}
                >
                  <FontAwesome5
                    name="network-wired"
                    size={24}
                    color="#f87171"
                    style={{ marginBottom: 8 }}
                  />
                </Animated.View>
                <Text style={styles.statValue}>Secure Infra</Text>
                <Text style={styles.statLabel}>Bharat Connect</Text>
              </View>
            )}
          </View>
        </View>

        {/* ABOUT SECTION (Orbit Animation) */}
        <View style={styles.aboutSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.badge}>
              <FontAwesome5 name="info-circle" size={10} color="#B52020" />
              <Text style={styles.badgeText}>About Biz360</Text>
            </View>
            <Text style={styles.sectionTitle}>
              Built to Simplify Trade, Payments, and Growth{"\n"}with{" "}
              <Text style={styles.textAccent}>Biz360 Ecosystem</Text>
            </Text>
            <Text style={styles.sectionDesc}>
              Biz360 connects sourcing, invoicing, payments, financing, and
              trust into one unified B2B platform.
            </Text>
          </View>

          <View style={styles.aboutContent}>
            <View style={styles.orbitContainer}>
              {/* Expanding Ripple Rings */}
              <Animated.View
                style={[
                  styles.orbitRipple,
                  {
                    transform: [{ scale: ripple1.scale }],
                    opacity: ripple1.opacity,
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.orbitRipple,
                  {
                    transform: [{ scale: ripple2.scale }],
                    opacity: ripple2.opacity,
                  },
                ]}
              />

              {/* Dashed background circle (simulated) */}
              <View style={styles.orbitDashedCircle} />

              {/* Center Logo */}
              <View style={styles.orbitCenter}>
                <FontAwesome5 name="shapes" size={24} color="#B52020" />
                <Text style={styles.orbitCenterText}>Biz360</Text>
              </View>

              {/* Orbit Nodes positioned via percentages */}
              <View style={[styles.orbitNode, { top: "10%", left: "50%" }]}>
                <FontAwesome5 name="store" size={14} color="#0C477C" />
                <Text style={styles.orbitNodeText}>Marketplace</Text>
              </View>
              <View style={[styles.orbitNode, { top: "25%", left: "81%" }]}>
                <FontAwesome5 name="shop" size={14} color="#0C477C" />
                <Text style={styles.orbitNodeText}>Storefront</Text>
              </View>
              <View style={[styles.orbitNode, { top: "59%", left: "89%" }]}>
                <FontAwesome5 name="network-wired" size={14} color="#0C477C" />
                <Text style={styles.orbitNodeText}>Bharat</Text>
              </View>
              <View style={[styles.orbitNode, { top: "86%", left: "67%" }]}>
                <FontAwesome5 name="file-invoice" size={14} color="#0C477C" />
                <Text style={styles.orbitNodeText}>Invoicing</Text>
              </View>
              <View style={[styles.orbitNode, { top: "86%", left: "33%" }]}>
                <FontAwesome5
                  name="money-bill-wave"
                  size={14}
                  color="#0C477C"
                />
                <Text style={styles.orbitNodeText}>Payments</Text>
              </View>
              <View style={[styles.orbitNode, { top: "59%", left: "11%" }]}>
                <FontAwesome5 name="chart-line" size={14} color="#0C477C" />
                <Text style={styles.orbitNodeText}>Financing</Text>
              </View>
              <View style={[styles.orbitNode, { top: "25%", left: "19%" }]}>
                <FontAwesome5 name="shield-alt" size={14} color="#0C477C" />
                <Text style={styles.orbitNodeText}>BizTrust</Text>
              </View>
            </View>

            <View style={styles.aboutTextContainer}>
              <Text style={styles.aboutH3}>
                A Unified Platform for Modern Business
              </Text>
              <Text style={styles.aboutP}>
                Biz360 replaces fragmented tools and manual processes with a
                single connected B2B SaaS system designed for real workflows.
              </Text>

              <View style={styles.listItem}>
                <View style={styles.listIconBlue}>
                  <FontAwesome5 name="check" size={10} color="#0C477C" />
                </View>
                <Text style={styles.listText}>
                  Manage digital trade, payments, and financing in one place
                </Text>
              </View>
              <View style={styles.listItem}>
                <View style={styles.listIconGreen}>
                  <FontAwesome5 name="check" size={10} color="#10b981" />
                </View>
                <Text style={styles.listText}>
                  Work securely with a 100% KYC-verified business network
                </Text>
              </View>
              <View style={styles.listItem}>
                <View style={styles.listIconBlue}>
                  <FontAwesome5 name="check" size={10} color="#0C477C" />
                </View>
                <Text style={styles.listText}>
                  Automate GST-compliant invoicing and reconciliation
                </Text>
              </View>
              <View style={styles.listItem}>
                <View style={styles.listIconGreen}>
                  <FontAwesome5 name="check" size={10} color="#10b981" />
                </View>
                <Text style={styles.listText}>
                  Access supply chain financing and faster working capital
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.primaryBtn,
                  { alignSelf: "flex-start", marginTop: 20 },
                ]}
              >
                <Text style={styles.primaryBtnText}>Explore Platform</Text>
                <FontAwesome5
                  name="arrow-right"
                  size={14}
                  color="#fff"
                  style={{ marginLeft: 8 }}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* FEATURES SECTION */}
        <View style={styles.featuresSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.badge}>
              <FontAwesome5 name="layer-group" size={10} color="#B52020" />
              <Text style={styles.badgeText}>Platform Capabilities</Text>
            </View>
            <Text style={styles.sectionTitle}>
              Powering Digital Trade &{" "}
              <Text style={styles.textAccent}>Growth</Text>
            </Text>
          </View>

          <View style={styles.featuresGrid}>
            {[
              {
                icon: "shopping-cart",
                title: "B2B Marketplace",
                desc: "Discover verified buyers, suppliers, and manufacturers across industries.",
              },
              {
                icon: "store",
                title: "Digital Storefront",
                desc: "Create an SEO-optimized digital storefront to showcase your B2B catalog.",
              },
              {
                icon: "file-signature",
                title: "Smart Bidding Engine",
                desc: "Raise RFQs, receive quotes, and compare vendor bids seamlessly.",
              },
              {
                icon: "file-invoice",
                title: "Smart Invoicing",
                desc: "Generate GST-compliant invoices & integrate directly with Tally ERP.",
              },
              {
                icon: "bolt",
                title: "Bharat Connect Payments",
                desc: "Enable interoperable B2B payments with real-time tracking.",
              },
              {
                icon: "money-bill-wave",
                title: "Invoice Financing",
                desc: "Unlock liquidity through supply chain financing via NBFC partners.",
              },
              {
                icon: "shield-alt",
                title: "BizTrust Engine",
                desc: "Assess buyer creditworthiness using AI risk scoring and history.",
              },
              {
                icon: "users-cog",
                title: "Multi-Entity Control",
                desc: "Manage multiple GSTINs and branches from a single unified dashboard.",
              },
            ].map((feat, idx) => (
              <View key={idx} style={styles.featureCard}>
                <View style={styles.featureIconWrap}>
                  <FontAwesome5 name={feat.icon} size={18} color="#0C477C" />
                </View>
                <Text style={styles.featureTitle}>{feat.title}</Text>
                <Text style={styles.featureDesc}>{feat.desc}</Text>
                <TouchableOpacity style={styles.knowMoreBtn}>
                  <Text style={styles.knowMoreText}>Know More</Text>
                  <FontAwesome5
                    name="arrow-right"
                    size={10}
                    color="#0C477C"
                    style={{ marginLeft: 4 }}
                  />
                </TouchableOpacity>
              </View>
            ))}
          </View>
          <TouchableOpacity
            style={[styles.primaryBtn, { alignSelf: "center", marginTop: 30 }]}
          >
            <Text style={styles.primaryBtnText}>Explore All Features</Text>
            <FontAwesome5
              name="arrow-right"
              size={14}
              color="#fff"
              style={{ marginLeft: 8 }}
            />
          </TouchableOpacity>
        </View>

        {/* ADVANTAGES SECTION */}
        <View style={styles.advantagesSection}>
          <View style={styles.sectionHeader}>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: "rgba(181, 32, 32, 0.2)",
                  borderColor: "rgba(181, 32, 32, 0.3)",
                },
              ]}
            >
              <FontAwesome5 name="star" size={10} color="#B52020" />
              <Text style={styles.badgeText}>Why Biz360</Text>
            </View>
            <Text style={[styles.sectionTitle, { color: "#fff" }]}>
              Built for Buyers, Sellers, Financing,{"\n"}and{" "}
              <Text style={styles.textAccent}>Scalable Ecosystems</Text>
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 16 }}
          >
            <View style={styles.advantageCard}>
              <Text style={styles.advTitle}>For Sellers</Text>
              <Text style={styles.advList}>
                <FontAwesome5 name="check" color="#60a5fa" /> Access 15K+ buyers
              </Text>
              <Text style={styles.advList}>
                <FontAwesome5 name="check" color="#60a5fa" /> Increase orders
                via RFQs
              </Text>
              <Text style={styles.advList}>
                <FontAwesome5 name="check" color="#60a5fa" /> Faster digital
                payouts
              </Text>
            </View>
            <View style={[styles.advantageCard, { borderColor: "#10b981" }]}>
              <Text style={styles.advTitle}>For Buyers</Text>
              <Text style={styles.advList}>
                <FontAwesome5 name="check" color="#34d399" /> Discover verified
                suppliers
              </Text>
              <Text style={styles.advList}>
                <FontAwesome5 name="check" color="#34d399" /> Compare multiple
                bids
              </Text>
              <Text style={styles.advList}>
                <FontAwesome5 name="check" color="#34d399" /> 60-day credit
                lines
              </Text>
            </View>
            <View
              style={[
                styles.advantageCard,
                {
                  borderColor: "#0C477C",
                  backgroundColor: "rgba(12, 71, 124, 0.2)",
                },
              ]}
            >
              <View style={styles.highImpactBadge}>
                <Text style={styles.highImpactText}>High Impact</Text>
              </View>
              <Text style={styles.advTitle}>For Financing</Text>
              <Text style={[styles.advList, { color: "#fff" }]}>
                <FontAwesome5 name="check" color="#60a5fa" /> Bank & NBFC
                capital
              </Text>
              <Text style={[styles.advList, { color: "#fff" }]}>
                <FontAwesome5 name="check" color="#60a5fa" /> Invoice
                discounting
              </Text>
              <Text style={[styles.advList, { color: "#fff" }]}>
                <FontAwesome5 name="check" color="#60a5fa" /> Scale credit
                securely
              </Text>
            </View>
            <View style={[styles.advantageCard, { borderColor: "#a855f7" }]}>
              <Text style={styles.advTitle}>For Ecosystems</Text>
              <Text style={styles.advList}>
                <FontAwesome5 name="check" color="#c084fc" /> Private supply
                networks
              </Text>
              <Text style={styles.advList}>
                <FontAwesome5 name="check" color="#c084fc" /> Targeted campaigns
              </Text>
              <Text style={styles.advList}>
                <FontAwesome5 name="check" color="#c084fc" /> Connect trade &
                logistics
              </Text>
            </View>
          </ScrollView>

          <TouchableOpacity
            style={[styles.primaryBtn, { alignSelf: "center", marginTop: 40 }]}
          >
            <Text style={styles.primaryBtnText}>Start Growing</Text>
            <FontAwesome5
              name="arrow-right"
              size={14}
              color="#fff"
              style={{ marginLeft: 8 }}
            />
          </TouchableOpacity>
        </View>

        {/* PROGRAMS SECTION */}
        <View style={styles.programsSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.badge}>
              <FontAwesome5 name="cubes" size={10} color="#B52020" />
              <Text style={styles.badgeText}>Programs Ecosystem</Text>
            </View>
            <Text style={styles.sectionTitle}>
              Design Your Own{" "}
              <Text style={styles.textAccent}>Trade Network</Text>
            </Text>
          </View>

          <View style={styles.programsContainer}>
            <View style={styles.tabsCol}>
              {[
                {
                  id: "prog1",
                  title: "Marketplace Programs",
                  icon: "globe",
                  color: "#2563eb",
                  bg: "#dbeafe",
                },
                {
                  id: "prog2",
                  title: "Financing Programs",
                  icon: "bolt",
                  color: "#10b981",
                  bg: "#ecfdf5",
                },
                {
                  id: "prog3",
                  title: "Promotions & Offers",
                  icon: "tags",
                  color: "#f43f5e",
                  bg: "#fff1f2",
                },
                {
                  id: "prog4",
                  title: "Supply Chain Networks",
                  icon: "truck",
                  color: "#f59e0b",
                  bg: "#fffbeb",
                },
                {
                  id: "prog5",
                  title: "Custom Private Networks",
                  icon: "network-wired",
                  color: "#a855f7",
                  bg: "#faf5ff",
                },
              ].map((tab) => (
                <TouchableOpacity
                  key={tab.id}
                  style={[
                    styles.tabBtn,
                    activeTab === tab.id && styles.tabBtnActive,
                  ]}
                  onPress={() => setActiveTab(tab.id)}
                >
                  <View
                    style={[styles.tabIconWrap, { backgroundColor: tab.bg }]}
                  >
                    <FontAwesome5 name={tab.icon} size={18} color={tab.color} />
                  </View>
                  <Text
                    style={[
                      styles.tabBtnText,
                      activeTab === tab.id && styles.tabBtnTextActive,
                    ]}
                  >
                    {tab.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.tabContentArea}>
              <Text style={styles.tabContentTitle}>
                {programs[activeTab].title}
              </Text>
              <Text style={styles.tabContentDesc}>
                {programs[activeTab].desc}
              </Text>
              <Image
                source={{ uri: programs[activeTab].img }}
                style={styles.tabContentImage}
              />
            </View>
          </View>
          <TouchableOpacity
            style={[styles.primaryBtn, { alignSelf: "center", marginTop: 40 }]}
          >
            <Text style={styles.primaryBtnText}>Explore Programs</Text>
            <FontAwesome5
              name="arrow-right"
              size={14}
              color="#fff"
              style={{ marginLeft: 8 }}
            />
          </TouchableOpacity>
        </View>

        {/* SUCCESS STORIES SECTION */}
        <View style={styles.featuresSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.badge}>
              <FontAwesome5 name="file-contract" size={10} color="#B52020" />
              <Text style={styles.badgeText}>Success Stories</Text>
            </View>
            <Text style={styles.sectionTitle}>
              Real Results from{" "}
              <Text style={styles.textAccent}>Real Businesses</Text>
            </Text>
          </View>
          <View
            style={[styles.featuresGrid, { justifyContent: "center", gap: 16 }]}
          >
            {/* Story 1 */}
            <View
              style={[
                styles.featureCard,
                { width: width > 768 ? "30%" : "100%" },
              ]}
            >
              <View style={styles.storyTag}>
                <Text style={styles.storyTagText}>Manufacturing</Text>
              </View>
              <Text style={styles.storyTitle}>
                Improving Cash Flow for Steel Supplier
              </Text>
              <Text style={styles.storyDesc}>
                Reduced payment delays and improved liquidity using invoice
                financing.
              </Text>
              <Text style={styles.storyHighlight}>40% Faster Payments</Text>
              <TouchableOpacity>
                <Text style={styles.knowMoreText}>
                  View Case Study <FontAwesome5 name="arrow-right" size={10} />
                </Text>
              </TouchableOpacity>
            </View>
            {/* Story 2 */}
            <View
              style={[
                styles.featureCard,
                { width: width > 768 ? "30%" : "100%" },
              ]}
            >
              <View style={styles.storyTag}>
                <Text style={styles.storyTagText}>FMCG Distribution</Text>
              </View>
              <Text style={styles.storyTitle}>
                Scaling Order Volume with RFQ System
              </Text>
              <Text style={styles.storyDesc}>
                Increased order volume leveraging RFQ-based procurement network.
              </Text>
              <Text style={styles.storyHighlight}>2X Order Growth</Text>
              <TouchableOpacity>
                <Text style={styles.knowMoreText}>
                  View Case Study <FontAwesome5 name="arrow-right" size={10} />
                </Text>
              </TouchableOpacity>
            </View>
            {/* Story 3 */}
            <View
              style={[
                styles.featureCard,
                { width: width > 768 ? "30%" : "100%" },
              ]}
            >
              <View style={styles.storyTag}>
                <Text style={styles.storyTagText}>Agriculture</Text>
              </View>
              <Text style={styles.storyTitle}>
                Efficient Procurement for Agro Business
              </Text>
              <Text style={styles.storyDesc}>
                Streamlined sourcing using structured bidding and verified
                suppliers.
              </Text>
              <Text style={styles.storyHighlight}>30% Cost Optimization</Text>
              <TouchableOpacity>
                <Text style={styles.knowMoreText}>
                  View Case Study <FontAwesome5 name="arrow-right" size={10} />
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* TESTIMONIALS SECTION */}
        <View style={[styles.advantagesSection, { paddingVertical: 80 }]}>
          <View style={styles.sectionHeader}>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: "rgba(181, 32, 32, 0.2)",
                  borderColor: "rgba(181, 32, 32, 0.3)",
                },
              ]}
            >
              <FontAwesome5 name="quote-left" size={10} color="#B52020" />
              <Text style={styles.badgeText}>Client Testimonials</Text>
            </View>
            <Text style={[styles.sectionTitle, { color: "#fff" }]}>
              Trusted by <Text style={styles.textAccent}>Industry Leaders</Text>
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 20 }}
          >
            {/* Testimonial 1 */}
            <View style={styles.testiCard}>
              <View style={styles.stars}>
                <FontAwesome5 name="star" solid color="#fbbf24" />
                <FontAwesome5 name="star" solid color="#fbbf24" />
                <FontAwesome5 name="star" solid color="#fbbf24" />
                <FontAwesome5 name="star" solid color="#fbbf24" />
                <FontAwesome5 name="star" solid color="#fbbf24" />
              </View>
              <Text style={styles.testiQuote}>
                "Biz360 completely changed how we handle B2B invoicing. The
                integrated payments mean we get settled 3x faster."
              </Text>
              <View style={styles.testiAuthorRow}>
                <View style={styles.testiAvatar}>
                  <Text style={styles.testiAvatarText}>AS</Text>
                </View>
                <View>
                  <Text style={styles.testiName}>Amit Sharma</Text>
                  <Text style={styles.testiCompany}>SHARMA STEEL</Text>
                </View>
              </View>
            </View>
            {/* Testimonial 2 */}
            <View style={styles.testiCard}>
              <View style={styles.stars}>
                <FontAwesome5 name="star" solid color="#fbbf24" />
                <FontAwesome5 name="star" solid color="#fbbf24" />
                <FontAwesome5 name="star" solid color="#fbbf24" />
                <FontAwesome5 name="star" solid color="#fbbf24" />
                <FontAwesome5 name="star" solid color="#fbbf24" />
              </View>
              <Text style={styles.testiQuote}>
                "We now manage orders, invoicing, and payments from one
                platform. Procurement is highly efficient."
              </Text>
              <View style={styles.testiAuthorRow}>
                <View style={styles.testiAvatar}>
                  <Text style={styles.testiAvatarText}>NV</Text>
                </View>
                <View>
                  <Text style={styles.testiName}>Neha Verma</Text>
                  <Text style={styles.testiCompany}>VERMA AGRO</Text>
                </View>
              </View>
            </View>
            {/* Testimonial 3 */}
            <View style={styles.testiCard}>
              <View style={styles.stars}>
                <FontAwesome5 name="star" solid color="#fbbf24" />
                <FontAwesome5 name="star" solid color="#fbbf24" />
                <FontAwesome5 name="star" solid color="#fbbf24" />
                <FontAwesome5 name="star" solid color="#fbbf24" />
                <FontAwesome5 name="star" solid color="#fbbf24" />
              </View>
              <Text style={styles.testiQuote}>
                "Access to working capital quickly and trading with verified
                partners has transformed how we operate."
              </Text>
              <View style={styles.testiAuthorRow}>
                <View style={styles.testiAvatar}>
                  <Text style={styles.testiAvatarText}>RJ</Text>
                </View>
                <View>
                  <Text style={styles.testiName}>Rohit Jain</Text>
                  <Text style={styles.testiCompany}>JAIN INDUSTRIAL</Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>

        {/* CTA SECTION */}
        <View style={styles.ctaSection}>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: "rgba(255,255,255,0.1)",
                borderColor: "rgba(255,255,255,0.2)",
              },
            ]}
          >
            <FontAwesome5 name="rocket" size={10} color="#f87171" />
            <Text style={[styles.badgeText, { color: "#fff" }]}>
              Join Biz360 Today
            </Text>
          </View>
          <Text
            style={[styles.sectionTitle, { color: "#fff", marginBottom: 24 }]}
          >
            Claim Your{" "}
            <Text style={{ color: "#f87171" }}>Verified Business Identity</Text>
          </Text>

          <View style={styles.ctaForm}>
            <TextInput
              placeholder="Enter Company Name"
              placeholderTextColor="#94a3b8"
              style={styles.ctaInput}
            />
            <TextInput
              placeholder="Enter 15-digit GSTIN *"
              placeholderTextColor="#94a3b8"
              style={styles.ctaInput}
            />
            <TouchableOpacity
              style={[
                styles.primaryBtn,
                {
                  backgroundColor: "#B52020",
                  width: width > 768 ? "auto" : "100%",
                },
              ]}
            >
              <Text style={styles.primaryBtnText}>Launch Storefront</Text>
              <FontAwesome5
                name="arrow-right"
                size={14}
                color="#fff"
                style={{ marginLeft: 8 }}
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.ctaFooterText}>
            <FontAwesome5 name="clock" size={10} /> Live in 10 mins |{" "}
            <FontAwesome5 name="tag" size={10} /> Zero setup fees |{" "}
            <FontAwesome5 name="shield-check" size={10} /> 100% KYC Verified
          </Text>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <View style={styles.footerTop}>
            <View style={styles.logoContainer}>
              <FontAwesome5 name="shapes" size={24} color="#B52020" />
              <Text style={[styles.logoText, { color: "#fff" }]}>Biz360</Text>
            </View>
            <Text style={styles.footerDesc}>
              Biz360 is India's leading unified B2B commerce platform. We
              empower manufacturers, distributors, and retailers by bridging the
              gap between digital trade, secure payments, and embedded financing
              to eliminate MSME trade friction.
            </Text>
          </View>

          <View style={styles.footerLinksGrid}>
            <View style={styles.footerCol}>
              <Text style={styles.footerTitle}>Company</Text>
              <Text style={styles.footerLink}>Our Mission</Text>
              <Text style={styles.footerLink}>Careers</Text>
              <Text style={styles.footerLink}>Partner Program</Text>
              <Text style={styles.footerLink}>Contact Us</Text>
            </View>
            <View style={styles.footerCol}>
              <Text style={styles.footerTitle}>Platform</Text>
              <Text style={styles.footerLink}>B2B Marketplace</Text>
              <Text style={styles.footerLink}>Digital Storefront</Text>
              <Text style={styles.footerLink}>Smart Invoicing</Text>
              <Text style={styles.footerLink}>Developer APIs</Text>
            </View>
            <View style={styles.footerCol}>
              <Text style={styles.footerTitle}>Resources</Text>
              <Text style={styles.footerLink}>Help Centre</Text>
              <Text style={styles.footerLink}>Case Studies</Text>
              <Text style={styles.footerLink}>Privacy Policy</Text>
              <Text style={styles.footerLink}>Terms of Service</Text>
            </View>
          </View>

          <View style={styles.footerBottom}>
            <Text style={styles.footerCopy}>
              © 2026 Biz360. All rights reserved.
            </Text>
            <Text style={styles.footerPowered}>Powered by BHARAT CONNECT</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles: any = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  container: { flex: 1 },
  textAccent: { color: "#B52020" },

  // Header
  header: {
    height: 70,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    justifyContent: "center",
    paddingHorizontal: 20,
    zIndex: 50,
  },
  headerInner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoContainer: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoText: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0C477C",
    letterSpacing: -0.5,
  },
  headerNavHiddenOnMobile: {
    display: width > 768 ? "flex" : "none",
    flexDirection: "row",
    gap: 24,
  },
  navLinkText: { fontSize: 13, fontWeight: "700", color: "#334155" },
  headerAuth: { flexDirection: "row", alignItems: "center", gap: 16 },
  signInText: { color: "#475569", fontSize: 13, fontWeight: "700" },
  getStartedBtn: {
    backgroundColor: "#0C477C",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  getStartedBtnText: { color: "#fff", fontSize: 13, fontWeight: "700" },

  // Hero
  heroSection: {
    paddingTop: 60,
    paddingBottom: 100,
    alignItems: "center",
    paddingHorizontal: 20,
    backgroundColor: "#f8fafc",
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(12, 71, 124, 0.05)",
    borderColor: "rgba(12, 71, 124, 0.1)",
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 24,
  },
  heroBadgeText: {
    color: "#0C477C",
    fontSize: 10,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: width > 768 ? 48 : 32,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
    lineHeight: width > 768 ? 56 : 40,
    marginBottom: 16,
  },
  heroTitleAccent: { color: "#B52020" },
  heroSub: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    maxWidth: 600,
    lineHeight: 22,
    marginBottom: 32,
    fontWeight: "500",
  },
  heroButtons: {
    flexDirection: width > 480 ? "row" : "column",
    gap: 16,
    marginBottom: 24,
    width: "100%",
    justifyContent: "center",
  },
  primaryBtn: {
    backgroundColor: "#0C477C",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  secondaryBtn: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: { color: "#334155", fontWeight: "700", fontSize: 14 },
  heroFeatures: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 10,
  },
  heroFeatureText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  dashboardImageContainer: {
    marginTop: 60,
    width: "100%",
    maxWidth: 900,
    alignItems: "center",
    position: "relative",
  },
  dashboardImage: {
    width: "100%",
    height: width > 768 ? 400 : 250,
    borderRadius: 12,
    backgroundColor: "#0f172a",
    transform: [{ perspective: 1000 }, { rotateX: "2deg" }],
  },

  // Hero Floating Glass Cards
  glassCard: {
    position: "absolute",
    backgroundColor: "rgba(255, 255, 255, 0.98)",
    width: 220,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.8)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
    borderLeftWidth: 4,
    borderLeftColor: "#0C477C",
    zIndex: 10,
  },
  glassCardTopLeft: { top: -20, left: -40 },
  glassCardTopRight: { top: 20, right: -40 },
  glassCardBottomLeft: { bottom: -40, left: -20 },
  glassCardBottomRight: { bottom: -20, right: -30 },
  glassCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBadge: {
    fontSize: 9,
    fontWeight: "900",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
  },
  glassCardTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  glassCardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  rowLabel: { fontSize: 10, color: "#475569", fontWeight: "700" },
  rowValue: { fontSize: 10, color: "#64748b" },
  rowValueLite: { fontSize: 10, color: "#64748b", marginBottom: 4 },
  glassCardAmount: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0f172a",
    marginTop: 4,
    letterSpacing: -0.5,
  },

  // Stats
  statsWrapper: { paddingHorizontal: 20, marginTop: -40, zIndex: 20 },
  statsContainer: {
    backgroundColor: "#0C477C",
    borderRadius: 16,
    padding: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: width > 768 ? 20 : 10,
    shadowColor: "#0C477C",
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 10,
  },
  statBox: {
    width: width > 768 ? "18%" : "45%",
    alignItems: "center",
    marginVertical: 10,
  },
  statValue: {
    color: "#fff",
    fontSize: width > 768 ? 16 : 14,
    fontWeight: "700",
  },
  statLabel: {
    color: "#bfdbfe",
    fontSize: 9,
    fontWeight: "700",
    textTransform: "uppercase",
    marginTop: 4,
    letterSpacing: 0.5,
  },

  // Global Section Styles
  sectionHeader: {
    alignItems: "center",
    marginBottom: 40,
    paddingHorizontal: 20,
    marginTop: 20,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(12, 71, 124, 0.05)",
    borderColor: "rgba(12, 71, 124, 0.1)",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 12,
  },
  badgeText: {
    color: "#0C477C",
    fontSize: 10,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
    marginBottom: 12,
    lineHeight: 36,
  },
  sectionDesc: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    maxWidth: 600,
  },

  // About (Orbit)
  aboutSection: { backgroundColor: "#fff", paddingVertical: 60 },
  aboutContent: {
    flexDirection: width > 768 ? "row" : "column",
    paddingHorizontal: 20,
    gap: 40,
    alignItems: "center",
    justifyContent: "center",
    maxWidth: 1200,
    alignSelf: "center",
  },
  orbitContainer: {
    width: 300,
    height: 300,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  orbitDashedCircle: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderStyle: "dashed",
  },
  orbitRipple: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: "#bfdbfe",
  },
  orbitCenter: {
    width: 90,
    height: 90,
    backgroundColor: "#fff",
    borderRadius: 45,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#0C477C",
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  orbitCenterText: {
    color: "#0C477C",
    fontWeight: "900",
    fontSize: 14,
    marginTop: 4,
    letterSpacing: -0.5,
  },
  orbitNode: {
    position: "absolute",
    width: 64,
    height: 64,
    backgroundColor: "#fff",
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#f1f5f9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    marginLeft: -32,
    marginTop: -32,
    zIndex: 20,
  },
  orbitNodeText: {
    fontSize: 7,
    fontWeight: "700",
    color: "#334155",
    textTransform: "uppercase",
    marginTop: 4,
    textAlign: "center",
  },
  aboutTextContainer: { flex: 1, maxWidth: 500 },
  aboutH3: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  aboutP: { fontSize: 14, color: "#475569", marginBottom: 24, lineHeight: 22 },
  listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 12,
    backgroundColor: "#f8fafc",
    padding: 10,
    borderRadius: 8,
  },
  listIconBlue: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
  },
  listIconGreen: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
  },
  listText: {
    fontSize: 13,
    color: "#334155",
    fontWeight: "500",
    flex: 1,
    marginTop: 2,
  },

  // Features
  featuresSection: {
    paddingVertical: 60,
    backgroundColor: "#f8fafc",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    justifyContent: "space-between",
    maxWidth: 1200,
    alignSelf: "center",
  },
  featureCard: {
    backgroundColor: "#fff",
    width: width > 768 ? "23%" : "48%",
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  featureIconWrap: {
    width: 40,
    height: 40,
    backgroundColor: "#f8fafc",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  featureDesc: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 16,
    lineHeight: 18,
  },
  knowMoreBtn: { flexDirection: "row", alignItems: "center" },
  knowMoreText: { fontSize: 12, fontWeight: "700", color: "#0C477C" },

  // Advantages
  advantagesSection: { backgroundColor: "#0f172a", paddingVertical: 80 },
  advantageCard: {
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    width: 260,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
    position: "relative",
  },
  advTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 16,
  },
  advList: { fontSize: 12, color: "#cbd5e1", marginBottom: 10 },
  highImpactBadge: {
    position: "absolute",
    top: -10,
    alignSelf: "center",
    backgroundColor: "#0C477C",
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
  },
  highImpactText: {
    color: "#fff",
    fontSize: 8,
    fontWeight: "900",
    textTransform: "uppercase",
  },

  // Programs
  programsSection: { paddingVertical: 80, backgroundColor: "#fff" },
  programsContainer: {
    flexDirection: width > 768 ? "row" : "column",
    paddingHorizontal: 20,
    gap: 24,
    maxWidth: 1200,
    alignSelf: "center",
  },
  tabsCol: { flex: width > 768 ? 0.35 : 1, gap: 10 },
  tabBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  tabBtnActive: { backgroundColor: "#f8fafc", borderColor: "#0C477C" },
  tabIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  tabBtnText: { fontSize: 14, fontWeight: "700", color: "#475569" },
  tabBtnTextActive: { color: "#0f172a" },
  tabContentArea: {
    flex: width > 768 ? 0.65 : 1,
    backgroundColor: "#f8fafc",
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  tabContentTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  tabContentDesc: { fontSize: 14, color: "#475569", marginBottom: 20 },
  tabContentImage: { width: "100%", height: 220, borderRadius: 12 },

  // Success Stories specific
  storyTag: {
    alignSelf: "flex-start",
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 12,
  },
  storyTagText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
  },
  storyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  storyDesc: {
    fontSize: 12,
    color: "#475569",
    marginBottom: 12,
    lineHeight: 18,
  },
  storyHighlight: {
    fontSize: 14,
    fontWeight: "900",
    color: "#B52020",
    marginBottom: 12,
  },

  // Testimonials specific
  testiCard: {
    backgroundColor: "#1e293b",
    width: width > 768 ? 400 : 300,
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
  },
  stars: { flexDirection: "row", gap: 4, marginBottom: 12 },
  testiQuote: {
    fontSize: 14,
    color: "#cbd5e1",
    fontStyle: "italic",
    marginBottom: 16,
    lineHeight: 22,
  },
  testiAuthorRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  testiAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#475569",
    alignItems: "center",
    justifyContent: "center",
  },
  testiAvatarText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  testiName: { color: "#fff", fontSize: 14, fontWeight: "700" },
  testiCompany: { color: "#60a5fa", fontSize: 10, textTransform: "uppercase" },

  // CTA
  ctaSection: {
    backgroundColor: "#0C477C",
    paddingVertical: 60,
    alignItems: "center",
    paddingHorizontal: 20,
  },
  ctaForm: {
    width: "100%",
    maxWidth: 800,
    flexDirection: width > 768 ? "row" : "column",
    gap: 12,
    justifyContent: "center",
  },
  ctaInput: {
    flex: width > 768 ? 1 : undefined,
    width: width > 768 ? undefined : "100%",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
    fontSize: 14,
    color: "#0f172a",
    fontWeight: "500",
  },
  ctaFooterText: {
    color: "#bfdbfe",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 24,
    letterSpacing: 0.5,
  },

  // Footer
  footer: {
    backgroundColor: "#020617",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  footerTop: {
    marginBottom: 40,
    maxWidth: 1200,
    alignSelf: "center",
    width: "100%",
  },
  footerDesc: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 16,
    maxWidth: 500,
  },
  footerLinksGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 40,
    maxWidth: 1200,
    alignSelf: "center",
    width: "100%",
  },
  footerCol: { width: width > 768 ? "30%" : "45%", marginBottom: 20 },
  footerTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  footerLink: {
    color: "#94a3b8",
    fontSize: 12,
    marginBottom: 10,
    fontWeight: "500",
  },
  footerBottom: {
    borderTopWidth: 1,
    borderTopColor: "#1e293b",
    paddingTop: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    maxWidth: 1200,
    alignSelf: "center",
    width: "100%",
  },
  footerCopy: { color: "#64748b", fontSize: 12 },
  footerPowered: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
});
