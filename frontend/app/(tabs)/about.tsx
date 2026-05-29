import CustomHeroSection from "@/components/custom/CustomHeroSection";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import WhyChooseUs from "@/components/WhyChooseUs";
import React from "react";
import { ScrollView, View } from "react-native";

const AboutScreen = () => {
  return (
    <View style={{ flex: 1 }}>
      <Header />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 75 }}
      >
        <View>
          <CustomHeroSection
            badgeText="ABOUT BIZ360"
            titleLines={["Empowering Businesses", "with Smart"]}
            titleHighlight="B2B"
            titleEnd="Solutions."
            subtitle="Biz360 is built to simplify and strengthen modern business operations. 
            We provide a seamless B2B platform that connects suppliers, retailers, 
            and enterprises through secure transactions, efficient sourcing, 
            GST-compliant invoicing, and scalable digital infrastructure. 
            Our mission is to help businesses grow faster with reliability, 
            transparency, and technology-driven efficiency."
            primaryButton={{
              label: "Explore Platform",
              onPress: () => {},
            }}
            secondaryButton={{
              label: "Contact Us",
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
                name: "people",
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
          <HeroSection />
          <WhyChooseUs />
          <TestimonialsSection />
          <Footer />
        </View>
      </ScrollView>
    </View>
  );
};

export default AboutScreen;
