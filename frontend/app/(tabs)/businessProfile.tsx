import Footer from "@/components/Footer";
import Header from "@/components/Header";
import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import BusinessProfileBizTrust from "../components/BusinessProfile/BizTrust";
import BusinessProfileContact from "../components/BusinessProfile/Contact";
import BusinessProfileGallery from "../components/BusinessProfile/Gallery";
import BusinessProfileHero from "../components/BusinessProfile/Hero";
import BusinessProfileIndustries from "../components/BusinessProfile/Industries";
import BusinessProfileOverview from "../components/BusinessProfile/Overview";
import ProductModal from "../components/BusinessProfile/ProductModal";
import BusinessProfileProducts from "../components/BusinessProfile/Products";
import BusinessProfilePrograms from "../components/BusinessProfile/Programs";
import BusinessProfileSourcing from "../components/BusinessProfile/Sourcing";
import BusinessProfileStats from "../components/BusinessProfile/Stats";
import BusinessProfileTabs from "../components/BusinessProfile/Tabs";
import BusinessProfileTopBanner from "../components/BusinessProfile/TopBanner";

const BusinessProfileScreen = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return <BusinessProfileOverview onSwitchTab={setActiveTab} />;
      case "products":
        return (
          <BusinessProfileProducts
            onProductPress={(product) => setSelectedProduct(product)}
          />
        );
      case "sourcing":
        return <BusinessProfileSourcing />;
      case "programs":
        return <BusinessProfilePrograms />;
      case "biztrust":
        return <BusinessProfileBizTrust />;
      case "industries":
        return <BusinessProfileIndustries />;
      case "gallery":
        return <BusinessProfileGallery />;
      case "contact":
        return <BusinessProfileContact />;
      default:
        return <BusinessProfileOverview onSwitchTab={setActiveTab} />;
    }
  };

  return (
    <View className="flex-1 bg-slate-100">
      {/* <BusinessProfileHeader /> */}
      <Header />
      <ScrollView
        stickyHeaderIndices={[2]}
        showsVerticalScrollIndicator={false}
        className="flex-1"
      >
        <BusinessProfileTopBanner />
        <BusinessProfileHero onSwitchTab={setActiveTab} />
        <BusinessProfileStats onSwitchTab={setActiveTab} />
        <BusinessProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />

        <View className="px-3 lg:px-6 py-6 pb-24">{renderTabContent()}</View>

        {/* <BusinessProfileFooter /> */}
        <Footer />
      </ScrollView>

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          isVisible={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </View>
  );
};

export default BusinessProfileScreen;
