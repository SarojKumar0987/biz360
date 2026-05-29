import img1 from "@/assets/images/client-1.png";
import img2 from "@/assets/images/client-2.png";
import img3 from "@/assets/images/client-3.png";
import img4 from "@/assets/images/client-4.png";
import img5 from "@/assets/images/client-5.png";
import AboutBiz360Section from "@/components/AboutBiz360Section";
import ClaimIdentitySection from "@/components/ClaimIdentitySection";
import CustomPricingSection from "@/components/CustomPricingSection";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection1";
import PlatformCapabilitiesSection from "@/components/PlatformCapabilitiesSection";
import ProgramsEcosystemSection from "@/components/ProgramsEcosystemSection";
import SuccessStoriesSection from "@/components/SuccessStoriesSection";
import TestimonialsSectionSlidar from "@/components/TestimonialsSectionSlidar";
import WhyBiz360Section from "@/components/WhyBiz360Section";
import React from "react";
import { ScrollView, View } from "react-native";
import { useCountry } from "../context/CountryContext";

const HomeScreen = () => {
  const logos = [img1, img2, img3, img4, img5];
  const { country, countryCode, isIndia } = useCountry();
  console.log(isIndia, "yyyyyyyyyyyyyyy", country);

  return (
    <View style={{ flex: 1 }}>
      <Header />

      {/* Scrollable Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: 86,
        }}
      >
        <HeroSection />
        <AboutBiz360Section />
        <PlatformCapabilitiesSection />
        <WhyBiz360Section />
        <ProgramsEcosystemSection />
        {/* <ContentSection /> */}
        <CustomPricingSection logos={logos} />
        {/* <WhyChooseUs /> */}
        {/* <FeaturesSection /> */}
        {/* <WorkProcessSection /> */}
        {/* <ServicesSection /> */}
        {/* <PricingSection /> */}
        <SuccessStoriesSection />
        <TestimonialsSectionSlidar />
        {/* <TestimonialsSection /> */}
        {/* <JoinBizSection /> */}
        <ClaimIdentitySection />
        <Footer />
      </ScrollView>
    </View>
  );
};

export default HomeScreen;
