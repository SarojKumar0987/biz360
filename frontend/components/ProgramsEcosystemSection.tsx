import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Dimensions, Image, Text, TouchableOpacity, View } from "react-native";
import customizable_networks_program from "../assets/images/biz360/customizable_networks_program.png";
import financing_program from "../assets/images/biz360/financing_program.png";
import marketplace_program from "../assets/images/biz360/marketplace_program.png";
import promotion_program from "../assets/images/biz360/promotion_program.png";
import supply_chain_program from "../assets/images/biz360/supply_chain_program.png";

const screenWidth = Dimensions.get("window").width;
const isDesktop = screenWidth > 900;

const programs = [
  {
    id: "marketplace",
    title: "Marketplace Programs",
    desc: "Discover verified buyers and suppliers across India with AI-powered matching.",
    icon: "globe-outline",
    color: "#3b82f6",
    img: marketplace_program,
  },
  {
    id: "financing",
    title: "Financing Programs",
    desc: "Unlock working capital and invoice financing to grow your business faster.",
    icon: "flash-outline",
    color: "#22c55e",
    img: financing_program,
  },
  {
    id: "offers",
    title: "Promotions & Offers",
    desc: "Boost sales using cashback, rewards and promotional campaigns.",
    icon: "pricetag-outline",
    color: "#ef4444",
    img: promotion_program,
  },
  {
    id: "supply",
    title: "Supply Chain Networks",
    desc: "Build strong supply chain partnerships across the ecosystem.",
    icon: "cube-outline",
    color: "#f59e0b",
    img: supply_chain_program,
  },
  {
    id: "private",
    title: "Custom Private Networks",
    desc: "Create your own invite-only business network.",
    icon: "git-network-outline",
    color: "#a855f7",
    img: customizable_networks_program,
  },
];

const ProgramsEcosystemSection = () => {
  const [active, setActive] = useState(programs[0]);

  return (
    <View className="bg-[#f1f5f9] py-20 px-5 items-center">
      <View className="w-full max-w-[1200px]">
        {/* BADGE */}
        <View className="self-center bg-blue-50 border border-blue-100 px-5 py-2 rounded-full mb-6">
          <Text className="text-[#0C477C] text-xs font-extrabold tracking-[2px]">
            ⚙️ PROGRAMS ECOSYSTEM
          </Text>
        </View>

        {/* HEADING */}
        <Text className="text-center text-[38px] leading-[48px] font-extrabold text-slate-900 mb-14">
          Design Your Own <Text className="text-[#b91c1c]">Trade Network</Text>
        </Text>

        {/* MAIN GLASS CARD */}
        <View
          className="bg-white rounded-[28px] p-7 shadow-xl"
          style={{
            flexDirection: isDesktop ? "row" : "column",
          }}
        >
          {/* LEFT SIDEBAR */}
          <View style={{ width: isDesktop ? 360 : "100%" }}>
            {programs.map((item) => {
              const isActive = active.id === item.id;

              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => setActive(item)}
                  className={`flex-row items-center p-4 rounded-xl mb-3 ${
                    isActive ? "bg-blue-50 border border-blue-200" : "bg-white"
                  }`}
                  style={{
                    shadowColor: isActive ? "#000" : "transparent",
                    shadowOpacity: isActive ? 0.05 : 0,
                    shadowRadius: 10,
                  }}
                >
                  <View
                    style={{ backgroundColor: `${item.color}20` }}
                    className="w-12 h-12 rounded-xl items-center justify-center mr-4"
                  >
                    <Ionicons
                      name={item.icon as any}
                      size={22}
                      color={item.color}
                    />
                  </View>

                  <Text className="font-bold text-[15px] text-slate-700">
                    {item.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* RIGHT CONTENT */}
          <View
            style={{
              flex: 1,
              paddingLeft: isDesktop ? 30 : 0,
              marginTop: isDesktop ? 0 : 20,
            }}
          >
            <Text className="text-3xl font-extrabold text-slate-900 mb-3">
              {active.title}
            </Text>

            <Text className="text-slate-600 text-[15px] mb-6 leading-6">
              {active.desc}
            </Text>

            {/* BIG DASHBOARD PREVIEW */}
            <View className="bg-slate-100 rounded-2xl overflow-hidden shadow-lg">
              <Image
                source={active.img}
                resizeMode="cover"
                style={{
                  width: "100%",
                  height: isDesktop ? 280 : 220,
                  aspectRatio: 16 / 9,
                }}
              />
            </View>
          </View>
        </View>

        {/* CTA BUTTON */}
        <TouchableOpacity className="self-center mt-12 bg-[#0C477C] px-10 py-4 rounded-xl shadow-lg">
          <Text className="text-white font-bold text-[16px]">
            Explore Programs →
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ProgramsEcosystemSection;
