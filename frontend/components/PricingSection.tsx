import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ScrollView, Text, View } from "react-native";

const data = [
  {
    feature: "Verified & Trusted Vendors",
    offer:
      "Access to only pre-verified manufacturers, wholesalers, and B2B suppliers",
    benefit:
      "Ensures trust, quality assurance, and zero risk of fraudulent transactions",
  },
  {
    feature: "Bulk Buying with Best Deals",
    offer:
      "Negotiated prices and exclusive discounts for wholesale & high-volume purchases",
    benefit: "Maximize your savings and improve profit margins",
  },
  {
    feature: "Credit-Based Transactions & Financing",
    offer:
      "Buy Now, Pay Later options with flexible business loan & invoice financing",
    benefit: "Boosts cash flow without affecting business operations",
  },
  {
    feature: "Automated Invoicing & Inventory Management",
    offer:
      "Smart tools for invoicing, order tracking, and real-time stock updates",
    benefit:
      "Saves time, reduces manual errors, and simplifies backend processes",
  },
  {
    feature: "Secure & Transparent Transactions",
    offer:
      "Encrypted payments, fraud protection, and verified communication channels",
    benefit: "Conduct 100% secure and trackable transactions",
  },
  {
    feature: "Smart Search & AI-Powered Listings",
    offer:
      "Intelligent filters, price-based search, and personalized product suggestions",
    benefit: "Quickly find high-quality products at the best prices",
  },
  {
    feature: "End-to-End B2B Marketplace Solutions",
    offer:
      "A complete platform for sourcing, financing, automation, and vendor management",
    benefit: "A single, seamless solution for all your B2B needs",
  },
];

const PricingSection: React.FC = () => {
  return (
    <ScrollView
      style={{
        backgroundColor: "white",
        paddingVertical: 48,
        paddingHorizontal: 24,
      }}
      contentContainerStyle={{ alignItems: "center" }}
    >
      <View className="w-full max-w-[1100px] items-center">
        {/* <View className="bg-white py-12 px-6 lg:px-12 xl:px-24 items-center"> */}
        {/* Tag */}
        <View className="px-5 py-1.5 rounded-full bg-[#EDE6FF] mb-3">
          <Text className="text-sm font-semibold tracking-wider">
            <Text className="text-red-500">OUR </Text>
            <Text className="text-blue-500">PRICING</Text>
          </Text>
        </View>

        <Text className="text-3xl font-bold text-black mb-10 text-center">
          What Makes Biz360 the Smart Choice for Growing Businesses
        </Text>

        <View className="max-w-[750px] mb-10 px-4">
          <Text className="text-lg text-gray-700 text-center leading-relaxed">
            At Biz360, we’re proud of the positive impact we’ve had on
            businesses across industries. But don’t just take our word for it —
            hear directly from our satisfied clients who’ve experienced seamless
            transactions, cost savings, and growth by partnering with us.
          </Text>
        </View>

        {/* Table Alternative */}
        <View style={{ width: "100%" }}>
          {/* Header Row */}
          <LinearGradient
            colors={["#e0464f", "#3f5ed4"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              paddingVertical: 10,
              paddingHorizontal: 24,
              borderRadius: 9999,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
            }}
          >
            <Text style={{ flex: 1, fontWeight: "700", paddingHorizontal: 10 }}>
              Key Feature
            </Text>
            <Text style={{ flex: 1, fontWeight: "700", paddingHorizontal: 10 }}>
              What We Offer
            </Text>
            <Text style={{ flex: 1, fontWeight: "700", paddingHorizontal: 10 }}>
              How It Benefits You
            </Text>
          </LinearGradient>

          {/* Data Rows */}
          {data.map((item, index) => (
            <View
              key={index}
              style={{
                flexDirection: "row",
                borderBottomWidth: 1,
                borderColor: "#E5E7EB",
                paddingVertical: 12,
              }}
            >
              <Text style={{ flex: 1, paddingHorizontal: 10 }}>
                {item.feature}
              </Text>
              <Text style={{ flex: 1, paddingHorizontal: 10 }}>
                {item.offer}
              </Text>
              <Text style={{ flex: 1, paddingHorizontal: 10 }}>
                {item.benefit}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default PricingSection;
