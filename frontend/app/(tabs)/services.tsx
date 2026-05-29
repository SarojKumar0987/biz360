import heroImage from "@/assets/images/service-1.jpg";
import img5 from "@/assets/images/service-2.jpg";
import img6 from "@/assets/images/service-3.jpg";
import img7 from "@/assets/images/service-4.jpg";
import img3 from "@/assets/images/service-5.jpg";
import img4 from "@/assets/images/service-6.jpg";
import img1 from "@/assets/images/service-7.jpg";
import img2 from "@/assets/images/service-8.jpg";
import ContactHeading from "@/components/ContactHeading";
import CustomFeatureSection from "@/components/CustomFeatureSection";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import IndustryUseCases from "@/components/IndustryUseCases";
import ServiceIntroSection from "@/components/ServiceIntroSection";
import SolutionSection from "@/components/SolutionSection";
import TestimonialsSectionSlider1 from "@/components/TestimonialsSectionSlider1";
import React from "react";
import { ScrollView, View } from "react-native";

const Services = () => {
  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
    >
      <View>
        <Header />
        <ContactHeading
          title="OUR SERVICES"
          content="Built for Ambition. Powered by Innovation. Delivered with Trust."
        />
        <View className="w-full items-center">
          <ServiceIntroSection
            badge="SERVICE AND PRODUCT"
            heading1="Empowering B2B Excellence - One Smart Solution at a Time"
            description1="Biz360 offers a powerful combination of technology, industry insight, and business support to simplify every step of the B2B buying and selling journey. Our services are built to empower vendors, wholesalers, manufacturers, and buyers to connect, grow, and thrive in a digitally driven marketplace. Whether you're sourcing quality products, optimizing operations, or managing finances—Biz360 brings you everything you need under one roof."
            heading2="Discover Biz360’s Full-Service Ecosystem for Smarter B2B Operations"
            description2="Biz360 offers a powerful combination of technology, industry insight, and business support to simplify every step of the B2B buying and selling journey. Our services are built to empower vendors, wholesalers, manufacturers, and buyers to connect, grow, and thrive in a digitally driven marketplace. Whether you're sourcing quality products, optimizing operations, or managing finances—Biz360 brings you everything you need under one roof."
            image={heroImage}
          />

          <CustomFeatureSection
            imagePosition="right"
            title="Verified Vendors & Quality Products"
            subtitle="Trust Every Deal. Source with Confidence."
            desc="At Biz360, we ensure your supply chain is powered by credibility. Our vendor verification system screens and authenticates manufacturers and wholesalers based on certifications, product quality, and service history. This gives your business access to a curated network of reliable partners committed to maintaining high standards. No more guesswork or risky transactions—only quality and consistency, every time."
            benefits={[
              "Extensive network of audited and verified suppliers",
              "Category-specific quality certifications and compliance records",
              "High-standard product listings across diverse industries",
              "Transparent vendor profiles with performance ratings and history",
            ]}
            image={img5}
          />

          <CustomFeatureSection
            imagePosition="left"
            title="Bulk Buying with Negotiated Pricing"
            subtitle="Buy Smart. Save More. Scale Faster."
            desc="Whether you're a small retailer or a large-scale distributor, buying in bulk can unlock incredible savings and procurement flexibility. Biz360 allows you to negotiate directly with vendors, unlock special discounts, and manage custom deals for high-volume orders. With our pricing tools and real-time market insights, you’ll never overpay again—and you'll always get more for your business."
            benefits={[
              "Access to wholesale deals with volume-based discounts",
              "Negotiation features for personalized pricing",
              "Flexible ordering terms tailored to your needs",
              "Strengthened supplier relationships for long-term deals",
            ]}
            image={img6}
          />

          <CustomFeatureSection
            imagePosition="right"
            title="Credit-Based Transactions & Business Financing"
            subtitle="Your Growth Shouldn’t Wait—Finance it Smartly."
            desc="Cash flow limitations can hinder expansion—but not with Biz360. We offer secure and seamless access to credit lines and business loans through our financial partners. Our “Pay Later” feature lets you place orders today and pay after fulfillment, reducing immediate financial strain. Whether you’re investing in inventory or scaling operations, our credit-based system gives you breathing room to grow."
            benefits={[
              "Buy Now, Pay Later options for eligible buyers",
              "Short-term business loans and invoice financing",
              "Streamlined application with minimal paperwork",
              "Adjustable repayment timelines to match your business cycle",
            ]}
            image={img7}
          />

          <CustomFeatureSection
            imagePosition="left"
            title="Automated Invoicing & Inventory Solutions"
            subtitle="Simplify Operations. Minimize Errors. Maximize Control."
            desc="Managing finances and stock manually is inefficient and error-prone. Biz360 automates these processes to save time and reduce costs. Our invoicing system generates accurate, tax-compliant bills instantly, while inventory tools track movement, reorder levels, and stock alerts in real time. These tools are perfect for growing businesses seeking efficiency, clarity, and smart management from a single dashboard."
            benefits={[
              "Automated invoice generation aligned with GST and tax laws",
              "Real-time inventory visibility across product categories",
              "Auto-reorder settings and low-stock alerts",
              "Seamless integration with accounting and ERP tools",
            ]}
            image={img3}
          />

          <CustomFeatureSection
            imagePosition="right"
            title="Secure Transactions & Direct Communication"
            subtitle="Safe Deals. Clear Conversations. Faster Closures."
            desc="Security and transparency are non-negotiable in B2B commerce. That’s why Biz360 India features encrypted payment systems, secure user authentication, and live fraud monitoring to protect your money and data. Communicate directly with vendors via in-app chat or phone, resolve queries quickly, and close deals confidently—all within a trusted, secure platform."
            benefits={[
              "Advanced encryption protocols for all transactions",
              "Instant messaging and calling with verified vendors",
              "Full conversation history and communication logs",
              "Real-time fraud prevention systems and buyer protection",
            ]}
            image={img4}
          />

          <CustomFeatureSection
            imagePosition="left"
            title="Smart Search & Price-Based Listings"
            subtitle="Find the Right Product—Faster, Smarter, Cheaper."
            desc="Our advanced search system helps you find exactly what you’re looking for using filters like price, category, and vendor rating. Compare options side-by-side, discover tailored alternatives, and get straight to the product, price, and supplier that works best for you."
            benefits={[
              "Intelligent product matching based on your preferences",
              "Search filters for price, MOQ, location, category, etc.",
              "Compare listings for quality, pricing, and delivery timelines",
              "Save searches and create wishlists for recurring needs",
            ]}
            image={img1}
          />

          <CustomFeatureSection
            imagePosition="right"
            title="Streamlined Order Processing & Management"
            subtitle="From Click to Delivery—We Make it Seamless."
            desc="Placing and managing orders has never been easier. Biz360’s platform automates the order lifecycle from placement to confirmation, allocation, and shipment tracking — saving time and reducing operational headaches."
            benefits={[
              "End-to-end digital order lifecycle tracking",
              "Centralized dashboard for all business orders",
              "Shipment updates and delivery confirmation",
              "Easy returns and dispute handling mechanisms",
            ]}
            image={img2}
          />
        </View>
        <SolutionSection />
        <IndustryUseCases />
        <TestimonialsSectionSlider1 />
        <Footer />
      </View>
    </ScrollView>
  );
};

export default Services;
