import CTASection from "@/components/custom/CTASection";
import CustomHeroSection from "@/components/custom/CustomHeroSection";
import CustomFeatureSection from "@/components/CustomFeatureSection";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef } from "react";
import { ScrollView, View } from "react-native";

const FeaturesScreen = () => {
  const scrollRef = useRef<any>(null);
  const { section } = useLocalSearchParams<{
    section?: string;
  }>();

  const sectionPositions = useRef<Record<string, number>>({});

  useEffect(() => {
    if (!section) return;

    const timer = setTimeout(() => {
      const y = sectionPositions.current[section];

      if (y !== undefined && scrollRef.current) {
        scrollRef.current.scrollTo({
          y: y,
          animated: true,
        });
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [section]);

  const featuresHeroProps = {
    badgeText: "Platform Features",

    titleLines: ["Powerful Features Built", "for Modern"],
    titleHighlight: "B2B Businesses",
    titleEnd: "",

    subtitle:
      "Explore the tools that power the Biz360 ecosystem. From smart catalog management and automated GST invoicing to secure payments and supply chain financing — everything you need to run and scale your B2B operations from one unified platform.",

    primaryButton: {
      label: "Explore Features",
      onPress: () => {},
    },

    secondaryButton: {
      label: "Book Demo",
    },
  };

  return (
    <View style={{ flex: 1 }}>
      <Header />
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 75 }}
      >
        <View>
          <CustomHeroSection
            badgeText="STRATEGIC BUSINESS ADVANTAGES"
            titleLines={["High-Performance Infrastructure", "for a"]}
            titleHighlight="Elite B2B"
            titleEnd="Operations."
            subtitle="Accelerate your market reach with tools designed for high-velocity 
            commerce. Biz360 integrates professional sourcing, GST-compliant invoicing, 
            and secure settlements into a single high-performance environment, giving you 
            the definitive edge to scale your trade volume with absolute precision."
            primaryButton={{
              label: "Get Started Now",
              onPress: () => {},
            }}
            secondaryButton={{
              label: "Contact Sales",
            }}
            floatingIcons={[
              {
                lib: "FontAwesome5",
                name: "shield-alt",
                color: "#0C477C",
                style: { position: "absolute", top: 80, right: 80 },
              },
              {
                lib: "FontAwesome",
                name: "pie-chart",
                color: "#0C477C",
                style: { position: "absolute", top: 80, left: 80 },
              },
              {
                lib: "Ionicons",
                name: "trending-up",
                color: "#0C477C",
                style: { position: "absolute", bottom: 80, left: 80 },
              },
              {
                lib: "FontAwesome6",
                name: "boxes-packing",
                color: "#0C477C",
                style: { position: "absolute", bottom: 80, right: 80 },
              },
            ]}
          />
          {/* 1. Global B2B Marketplace */}
          <View
            onLayout={(e) =>
              (sectionPositions.current["b2b-network"] = e.nativeEvent.layout.y)
            }
          >
            <CustomFeatureSection
              imagePosition="left"
              title="B2B Network"
              subtitle="Global B2B Marketplace"
              desc="Dive into India’s robust digital commerce ecosystem. Connect with high-intent buyers, vetted suppliers, and top-tier manufacturers. Effortlessly discover partners matching your specific procurement needs using advanced AI algorithms for fraud-free business expansion."
              benefits={[
                "Pan-India reach across 50+ industrial product categories.",
                "Direct communication channels with enterprise decision-makers.",
                "Strictly vetted KYC profiles to completely eliminate trade fraud.",
                "AI-powered buyer and supplier intelligent matching algorithms.",
                "Real-time demand forecasting and global supply trend analytics.",
              ]}
              image={{
                uri: "https://images.unsplash.com/photo-1586528116311-ad8ed7cee00a?auto=format&fit=crop&w=1200&q=80",
              }}
              iconName="globe"
              iconColorHex="#0C477C"
              iconBgClass="bg-blue-50"
              iconBorderClass="border-blue-100"
              containerBgClass="bg-white"
            />
          </View>

          {/* 2. Enterprise Storefront */}
          <View
            onLayout={(e) =>
              (sectionPositions.current["storefront"] = e.nativeEvent.layout.y)
            }
          >
            <CustomFeatureSection
              imagePosition="right"
              title="Digital Presence"
              subtitle="Enterprise Storefront"
              desc="Elevate your brand presence with a highly customizable, enterprise-grade digital storefront. Showcase your complete product catalog, manufacturing capabilities, and quality certifications through an intuitive, SEO-optimized interface designed to capture high-quality leads."
              benefits={[
                "Custom-branded enterprise profile pages with unique URLs.",
                "High-density visual catalog grids with advanced technical filtering.",
                "Automated high-ranking SEO built directly into your product data.",
                "Integrated lead capture forms and instant WhatsApp chat bridging.",
                "Multimedia infrastructure gallery for impressive factory showcases.",
              ]}
              image={{
                uri: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
              }}
              iconName="store"
              iconColorHex="#B52020"
              iconBgClass="bg-red-50"
              iconBorderClass="border-red-100"
              containerBgClass="bg-slate-50"
            />
          </View>

          {/* 3. Smart Bidding Engine */}
          <View
            onLayout={(e) =>
              (sectionPositions.current["bidding"] = e.nativeEvent.layout.y)
            }
          >
            <CustomFeatureSection
              imagePosition="left"
              title="Procurement Solutions"
              subtitle="Smart Bidding Engine"
              desc="Revolutionize procurement with our data-driven Smart Bidding Engine. Float structured RFQs to a targeted pool of vendors, receive comparable quotes in real-time, and let our intelligent matrix automatically calculate landed costs and tax implications."
              benefits={[
                "Publish public or private RFQs to highly specific vendor lists.",
                "Side-by-side bid comparison matrix with landed cost calculations.",
                "Automated negotiation and streamlined counter-offer workflows.",
                "Historical price tracking and vendor performance lifecycle analytics.",
                "Secure audit trails generated automatically for corporate compliance.",
              ]}
              image={{
                uri: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
              }}
              iconName="chart-pie"
              iconColorHex="#2563EB"
              iconBgClass="bg-blue-50"
              iconBorderClass="border-blue-100"
              containerBgClass="bg-white"
            />
          </View>

          {/* 4. Smart E-Invoicing */}
          <View
            onLayout={(e) =>
              (sectionPositions.current["invoicing"] = e.nativeEvent.layout.y)
            }
          >
            <CustomFeatureSection
              imagePosition="right"
              title="Automated Compliance"
              subtitle="Smart E-Invoicing"
              desc="Eradicate manual data entry with our seamless, automated e-invoicing infrastructure. Instantly generate GST-compliant tax invoices, e-Way bills, and e-Invoices (IRN) directly from purchase orders with bi-directional API integrations to major ERPs like Tally."
              benefits={[
                "1-click conversion from confirmed Purchase Order to Tax Invoice.",
                "Built-in automated e-Way bill and e-Invoice (IRN) generation.",
                "Seamless bi-directional API syncing with Tally, Zoho, and SAP.",
                "Automated tax calculations and live GST compliance validation checks.",
                "Instant digital delivery of documents straight to buyer dashboards.",
              ]}
              image={{
                uri: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=80",
              }}
              iconName="file-invoice"
              iconColorHex="#0D9488"
              iconBgClass="bg-teal-50"
              iconBorderClass="border-teal-100"
              containerBgClass="bg-slate-50"
            />
          </View>

          {/* 5. Bharat Connect Payments */}
          <View
            onLayout={(e) =>
              (sectionPositions.current["payments"] = e.nativeEvent.layout.y)
            }
          >
            <CustomFeatureSection
              imagePosition="left"
              title="Secure Settlements"
              subtitle="Bharat Connect Payments"
              desc="Experience secure B2B financial settlements powered by Bharat Connect. Handle high-volume transactions via NEFT, RTGS, and UPI with transparency. Protect large-scale orders with our milestone-based escrow system, ensuring funds are released only when delivery terms are met."
              benefits={[
                "NEFT, RTGS, and UPI corporate integrations natively supported.",
                "Milestone-based escrow guarantees safety for large value POs.",
                "Automated ledger reconciliation against platform-generated invoices.",
                "Real-time payment tracking and instant settlement notifications.",
                "Zero hidden transaction fees with highly transparent routing paths.",
              ]}
              image={{
                uri: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80",
              }}
              iconName="exchange-alt"
              iconColorHex="#EA580C"
              iconBgClass="bg-orange-50"
              iconBorderClass="border-orange-100"
              containerBgClass="bg-white"
            />
          </View>

          {/* 6. Supply Chain Financing */}
          <View
            onLayout={(e) =>
              (sectionPositions.current["financing"] = e.nativeEvent.layout.y)
            }
          >
            <CustomFeatureSection
              imagePosition="right"
              title="Working Capital"
              subtitle="Supply Chain Financing"
              desc="Unlock working capital through embedded supply chain financing. Partner with leading NBFCs for collateral-free invoice discounting tailored to your platform trade history. Empower your buyers with 60-to-90 day credit periods while receiving your funds within 48 hours."
              benefits={[
                "Discount approved invoices and receive funds directly in 48 hours.",
                "Offer 60-to-90 day credit lines to your trusted buyers securely.",
                "Zero-collateral credit options dynamically based on trade history.",
                "Seamless digital loan applications with instant API-driven approvals.",
                "Highly competitive interest rates tailored exclusively for MSME growth.",
              ]}
              image={{
                uri: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1200&q=80",
              }}
              iconName="hand-holding-usd"
              iconColorHex="#9333EA"
              iconBgClass="bg-purple-50"
              iconBorderClass="border-purple-100"
              containerBgClass="bg-slate-50"
            />
          </View>

          {/* 7. BizTrust AI Risk Engine */}
          <View
            onLayout={(e) =>
              (sectionPositions.current["biztrust"] = e.nativeEvent.layout.y)
            }
          >
            <CustomFeatureSection
              imagePosition="left"
              title="Trust & Verification"
              subtitle="BizTrust AI Risk Engine"
              desc="Trade with absolute confidence using our AI Risk Engine. Continuously evaluate buyer and supplier creditworthiness through real-time fulfillment rates, payment timelines, and dispute histories. Backed by automated GST verification, BizTrust ensures you transact safely."
              benefits={[
                "Track real-time fulfillment, on-time payment, and dispute metrics.",
                "Automated, continuous GST and Corporate Bank KYC verification.",
                "Transparent, peer-reviewed business ratings sourced from actual trades.",
                "Predictive default risk scoring using advanced AI behavior algorithms.",
                "Secure cloud document vault for storing quality & compliance certificates.",
              ]}
              image={{
                uri: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
              }}
              iconName="shield-alt"
              iconColorHex="#F59E0B"
              iconBgClass="bg-amber-50"
              iconBorderClass="border-amber-100"
              containerBgClass="bg-white"
            />
          </View>

          {/* 8. Multi-Entity Control */}
          <View
            onLayout={(e) =>
              (sectionPositions.current["multi-entity"] =
                e.nativeEvent.layout.y)
            }
          >
            <CustomFeatureSection
              imagePosition="right"
              title="Corporate Governance"
              subtitle="Multi-Entity Control"
              desc="Govern your entire corporate network from a single pane of glass. Effortlessly manage multiple GSTINs, diverse branch locations, and implement strict Role-Based Access Control for distinct procurement divisions while maintaining centralized oversight."
              benefits={[
                "Centralized parent-level dashboard for managing holding companies.",
                "Granular Role-Based Access Control (RBAC) for procurement teams.",
                "Branch-wise analytics consolidated into aggregated corporate reporting.",
                "Unified global vendor management systems across all subsidiary units.",
                "Cross-entity budget allocation and hard limits on spend tracking.",
              ]}
              image={{
                uri: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80",
              }}
              iconName="network-wired"
              iconColorHex="#0D9488"
              iconBgClass="bg-teal-50"
              iconBorderClass="border-teal-100"
              containerBgClass="bg-slate-50"
            />
          </View>
          <CTASection />
        </View>
        <Footer />
      </ScrollView>
    </View>
  );
};

export default FeaturesScreen;
