import React from "react";
import { ScrollView, View } from "react-native";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import EnterpriseSupplierSection from "../components/marketplace/EnterpriseSupplierSection";
import MarketplaceCategorySection from "../components/marketplace/MarketplaceCategorySection";
import MarketplaceHeroCard from "../components/marketplace/MarketplaceHeader";
import MarketplaceHero from "../components/marketplace/MarketplaceHero";
import MarketplaceMarquee from "../components/marketplace/MarketplaceMarquee";
import MarketplaceSection from "../components/marketplace/MarketplaceSection";
import PromoBanner from "../components/marketplace/PromoBanner";
import SectorGrid from "../components/marketplace/SectorGrid";

const MarketplaceScreen = () => {
  return (
    <View style={{ flex: 1 }}>
      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <MarketplaceHero />

        <SectorGrid />

        <MarketplaceCategorySection />

        <MarketplaceMarquee />
        <MarketplaceHeroCard />

        <MarketplaceSection title="Trending Bulk Deals" type="trending" />

        <MarketplaceSection title="New Arrivals & Direct OEM" type="new" />

        <MarketplaceSection
          title="Mill Overstock & Clearance"
          type="clearance"
        />

        <PromoBanner />

        <EnterpriseSupplierSection />

        <Footer />
      </ScrollView>
    </View>
  );
};

export default MarketplaceScreen;
