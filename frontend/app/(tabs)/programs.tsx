import Footer from "@/components/Footer";
import Header from "@/components/Header";

import CustomHeroSection from "@/components/custom/CustomHeroSection";
import CustomPagination from "@/components/custom/CustomPagination";
import ScreenLoader from "@/components/custom/ScreenLoader";
import { useLocalSearchParams } from "expo-router";
import React from "react";
import { ScrollView, View } from "react-native";
import EmptyProgram from "../components/programListing/EmptyProgram";
import ProgramCard from "../dashboard/program/ProgramCard";
import useProgramListing from "../services/programListing/programService";

const ProgramLisitng = () => {
  const {
    loading,
    programList,
    handleNavigate,
    formatDate,
    handleJoin,
    currentPage,
    totalPages,
    pageSize,
    setCurrentPage,
    setPageSize,
  } = useProgramListing();

  const { type } = useLocalSearchParams<{
    type?: string;
  }>();

  const HERO_CONTENT: Record<string, any> = {
    DEFAULT: {
      badgeText: "COMMERCIAL ARCHITECTURE",
      titleLines: [" Design and Launch Your Own", "Own"],
      titleHighlight: "Strategic Trade",
      titleEnd: "Frameworks.",
      subtitle:
        "Biz360 Programs provide the blueprint for scalable commercial partnerships.Move beyond fragmented one-off transactions and build structured frameworks that automate procurement, reward business loyalty, and strengthen your market position. We provide the enterprise infrastructure; you define the rules of engagement for your digital trade network.",
    },

    MARKETPLACE: {
      badgeText: "MARKET EXPANSION",
      titleLines: ["High-Impact"],
      titleHighlight: "Marketplace Visibility",
      titleEnd: "Programs",
      subtitle:
        "Scale your brand reach through structured marketplace initiatives designed to connect you with high-intent industrial buyers. Priority placement, verified visibility and AI-driven matching ensure your catalog reaches businesses ready to transact at scale.",
    },

    FINANCING: {
      badgeText: "CAPITAL ON DEMAND",
      titleLines: ["Integrated Trade Credit &"],
      titleHighlight: "Financing",
      titleEnd: "Programs",
      subtitle:
        "Bridge the working capital gap with integrated financial frameworks that keep your business moving. Offer extended credit to buyers while maintaining liquidity using NBFC-powered trade finance.",
    },

    PROMOTION: {
      badgeText: "REWARD ENGINEERING",
      titleLines: ["Data-Driven Trade"],
      titleHighlight: "Incentive",
      titleEnd: "Programs",
      subtitle:
        "Drive consistent buyer behavior using volume pricing, rebate tiers, and seasonal procurement campaigns designed to increase order frequency and recurring revenue.",
    },

    SUPPLY_CHAIN: {
      badgeText: "NETWORK OPTIMIZATION",
      titleLines: ["Digital Distribution &"],
      titleHighlight: "Channel",
      titleEnd: "Programs",
      subtitle:
        "Digitize your distributor network with real-time stock visibility, automated order reconciliation, and unified communication across every regional partner.",
    },

    CUSTOM_NETWORK: {
      badgeText: "PREMIER TRADE HUBS",
      titleLines: ["Branded Custom Private"],
      titleHighlight: "Trade Networks",
      titleEnd: "",
      subtitle:
        "Launch invite-only trade hubs with white-label branding, restricted data visibility and dedicated workflows for your most sensitive partnerships.",
    },
  };

  const heroData =
    HERO_CONTENT[(type as string)?.toUpperCase()] || HERO_CONTENT.DEFAULT;

  return (
    <View style={{ flex: 1 }}>
      <Header />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 75 }}
      >
        <ScreenLoader visible={loading} />

        <CustomHeroSection
          badgeText={heroData.badgeText}
          titleLines={heroData.titleLines}
          titleHighlight={heroData.titleHighlight}
          titleEnd={heroData.titleEnd}
          subtitle={heroData.subtitle}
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
        <View className="max-w-[1400px] w-full self-center px-6 py-8">
          {/* SEARCH
                <View className="items-center mb-6">
                  <View className="w-full md:w-[400px]">
                    <GlobalSearchField value={searchText} onChange={setSearchText} />
                  </View>
                </View> */}
          {/* PAGINATION */}
          <View className="flex-row justify-end mb-6">
            <CustomPagination
              currentPage={currentPage}
              totalPages={totalPages}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
            />
          </View>
          {/* Full screen loader for better UX during loading */}
          {/* EMPTY */}
          {!loading && programList?.length === 0 && <EmptyProgram />}
          {/* CARDS */}
          <View className="flex flex-row flex-wrap justify-start gap-3">
            {programList?.map((item: any) => (
              <ProgramCard
                key={item.program_id}
                item={item}
                businessId={""}
                formatDate={formatDate}
                formPublic={true}
                // onJoin={(id: string) => handleJoin(id)}
                loading={loading}
                onView={(id) => handleNavigate(id, "view")}
              />
            ))}
          </View>
        </View>

        <Footer />
      </ScrollView>
    </View>
  );
};

export default ProgramLisitng;
