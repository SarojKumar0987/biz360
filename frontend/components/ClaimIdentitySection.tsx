import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
    Dimensions,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const { width } = Dimensions.get("window");

const features = [
  "Get your Biz360 Verified badge instantly via GST-based onboarding",
  "Launch your digital storefront in minutes with zero setup cost",
  "Connect with 15,000+ verified buyers and suppliers",
  "Access faster payments and working capital solutions",
];

const ClaimIdentitySection = () => {
  const isMobile = width < 900;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        backgroundColor: "#eff6ff",
        flexGrow: 1,
      }}
    >
      <View
        style={{
          paddingTop: 40,
          paddingBottom: 50,
          paddingHorizontal: 20,
        }}
      >
        {/* HEADING */}
        <View
          style={{
            alignItems: "center",
            maxWidth: 900,
            alignSelf: "center",
          }}
        >
          <Text
            style={{
              fontSize: width > 768 ? 44 : 28,
              fontWeight: "900",
              color: "#0f172a",
              textAlign: "center",
              lineHeight: width > 768 ? 66 : 48,
              letterSpacing: -1,
            }}
          >
            Claim Your Verified Business Identity
          </Text>

          <Text
            style={{
              marginTop: 22,
              color: "#64748b",
              textAlign: "center",
              fontSize: 16,
              lineHeight: 32,
              maxWidth: 760,
              fontWeight: "500",
            }}
          >
            Join thousands of manufacturers, wholesalers, and distributors
            already using Biz360 to manage trade, payments, and financing in one
            platform. Get started in minutes and start growing with confidence.
          </Text>
        </View>

        {/* CONTENT */}
        <View
          style={{
            marginTop: 50,
            flexDirection: isMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 40,
            maxWidth: 1150,
            width: "100%",
            alignSelf: "center",
          }}
        >
          {/* LEFT */}
          <View
            style={{
              width: isMobile ? "100%" : "48%",
            }}
          >
            <Text
              style={{
                fontSize: 30,
                fontWeight: "800",
                color: "#0f172a",
                lineHeight: 52,
              }}
            >
              Start Your Digital Business Journey Today
            </Text>

            {/* FEATURES */}
            <View style={{ marginTop: 36 }}>
              {features.map((item, index) => (
                <View
                  key={index}
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                    marginBottom: 28,
                  }}
                >
                  {/* ICON */}
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 999,
                      backgroundColor: "#dcfce7",
                      alignItems: "center",
                      justifyContent: "center",
                      marginRight: 16,
                      marginTop: 2,
                    }}
                  >
                    <Ionicons name="checkmark" size={16} color="#16a34a" />
                  </View>

                  {/* TEXT */}
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 16,
                      lineHeight: 30,
                      color: "#334155",
                      fontWeight: "600",
                    }}
                  >
                    {item}
                  </Text>
                </View>
              ))}
            </View>

            {/* FOOTER TAGS */}
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                alignItems: "center",
                marginTop: 10,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "900",
                  letterSpacing: 1.2,
                  color: "#64748b",
                }}
              >
                LIVE IN 10 MINUTES
              </Text>

              <Text style={{ marginHorizontal: 10, color: "#cbd5e1" }}>•</Text>

              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "900",
                  letterSpacing: 1.2,
                  color: "#64748b",
                }}
              >
                ZERO SETUP FEES
              </Text>

              <Text style={{ marginHorizontal: 10, color: "#cbd5e1" }}>•</Text>

              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "900",
                  letterSpacing: 1.2,
                  color: "#64748b",
                }}
              >
                100% VERIFIED ECOSYSTEM
              </Text>
            </View>
          </View>

          {/* RIGHT CARD */}
          <View
            style={{
              width: isMobile ? "100%" : 470,
              backgroundColor: "#ffffff",
              borderRadius: 28,
              padding: 32,
              shadowColor: "#000",
              shadowOpacity: 0.08,
              shadowRadius: 25,
              elevation: 10,
              position: "relative",
            }}
          >
            {/* BADGE */}
            <View
              style={{
                position: "absolute",
                top: -16,
                right: 24,
                backgroundColor: "#dcfce7",
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: "#bbf7d0",
              }}
            >
              <Text
                style={{
                  color: "#15803d",
                  fontSize: 12,
                  fontWeight: "800",
                }}
              >
                Fast & Secure
              </Text>
            </View>

            {/* COMPANY */}
            <View style={{ marginBottom: 22 }}>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "700",
                  color: "#334155",
                  marginBottom: 10,
                }}
              >
                Company Name
              </Text>

              <TextInput
                placeholder="e.g. Apex Manufacturing Pvt Ltd"
                placeholderTextColor="#94a3b8"
                style={{
                  height: 58,
                  borderWidth: 1,
                  borderColor: "#e2e8f0",
                  borderRadius: 14,
                  backgroundColor: "#f8fafc",
                  paddingHorizontal: 18,
                  fontSize: 16,
                  color: "#0f172a",
                }}
              />
            </View>

            {/* GST */}
            <View style={{ marginBottom: 22 }}>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "700",
                  color: "#334155",
                  marginBottom: 10,
                }}
              >
                GST Number <Text style={{ color: "#dc2626" }}>*</Text>
              </Text>

              <TextInput
                placeholder="Enter your 15-digit GSTIN"
                placeholderTextColor="#94a3b8"
                style={{
                  height: 58,
                  borderWidth: 2,
                  borderColor: "#0C477C",
                  borderRadius: 14,
                  backgroundColor: "#ffffff",
                  paddingHorizontal: 18,
                  fontSize: 16,
                  color: "#0f172a",
                  fontWeight: "600",
                }}
              />
            </View>

            {/* MOBILE */}
            <View style={{ marginBottom: 30 }}>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "700",
                  color: "#334155",
                  marginBottom: 10,
                }}
              >
                Mobile Number
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  borderWidth: 1,
                  borderColor: "#e2e8f0",
                  borderRadius: 14,
                  overflow: "hidden",
                  backgroundColor: "#f8fafc",
                }}
              >
                <View
                  style={{
                    width: 70,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRightWidth: 1,
                    borderColor: "#e2e8f0",
                    backgroundColor: "#f1f5f9",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      color: "#64748b",
                      fontWeight: "700",
                    }}
                  >
                    +91
                  </Text>
                </View>

                <TextInput
                  placeholder="10-digit mobile number"
                  placeholderTextColor="#94a3b8"
                  keyboardType="number-pad"
                  style={{
                    flex: 1,
                    height: 58,
                    paddingHorizontal: 18,
                    fontSize: 16,
                    color: "#0f172a",
                  }}
                />
              </View>
            </View>

            {/* BUTTON */}
            <TouchableOpacity activeOpacity={0.9}>
              <LinearGradient
                colors={["#0C477C", "#155c9e"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{
                  height: 60,
                  borderRadius: 14,
                  justifyContent: "center",
                  alignItems: "center",
                  shadowColor: "#0C477C",
                  shadowOpacity: 0.3,
                  shadowRadius: 12,
                  elevation: 6,
                }}
              >
                <Text
                  style={{
                    color: "#fff",
                    fontSize: 20,
                    fontWeight: "900",
                  }}
                >
                  Launch My Storefront
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* SALES */}
            <TouchableOpacity
              activeOpacity={0.8}
              style={{
                alignItems: "center",
                marginTop: 24,
              }}
            >
              <Text
                style={{
                  color: "#64748b",
                  fontWeight: "700",
                  fontSize: 15,
                }}
              >
                Talk to Sales →
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default ClaimIdentitySection;
