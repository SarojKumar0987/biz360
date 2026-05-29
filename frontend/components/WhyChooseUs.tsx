import React from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import img4 from "@/assets/images/automated-inventory.png";
import img3 from "@/assets/images/flexible-payment.png";
import img2 from "@/assets/images/purchasing.png";
import img5 from "@/assets/images/secured-transactions.png";
import img6 from "@/assets/images/smart-search.png";
import img1 from "@/assets/images/verified-suppliers.png";
import { styles } from "@/utility/siteConfig";
import { FontAwesome5 } from "@expo/vector-icons";

const screenWidth = Dimensions.get("window").width;

const isDesktop = screenWidth > 1000;
const isTablet = screenWidth > 600 && screenWidth <= 1000;

const getColumns = () => {
  if (isDesktop) return "33.33%";
  if (isTablet) return "50%";
  return "100%";
};

interface Feature {
  title: string;
  desc: string;
  imgSrc: any;
}

const features: Feature[] = [
  {
    title: "Verified Vendors",
    desc: "Connect with verified manufacturers and trusted wholesalers through Verified Vendors.",
    imgSrc: img1,
  },
  {
    title: "Bulk Purchasing",
    desc: "Purchasing in bulk helps your business secure better prices and margins.",
    imgSrc: img2,
  },
  {
    title: "Financial Solutions",
    desc: "Offer customers flexible payment options and financing solutions.",
    imgSrc: img3,
  },
  {
    title: "Automated Operations",
    desc: "Simplify inventory management and invoicing with automation.",
    imgSrc: img4,
  },
  {
    title: "Secure Transactions",
    desc: "Communicate securely with verified sellers through trusted channels.",
    imgSrc: img5,
  },
  {
    title: "Competitive Deals",
    desc: "Find top-quality products at competitive prices using smart search.",
    imgSrc: img6,
  },
];

const FeatureCard = ({ item }: any) => {
  return (
    <View style={{ width: getColumns() }} className="p-3">
      <View className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-full">
        {/* IMAGE */}
        <View className="w-14 h-14 bg-[#f1f5f9] rounded-xl items-center justify-center mb-4">
          <Image
            source={item.imgSrc}
            style={{
              width: 26,
              height: 26,
              tintColor: "#0C477C",
            }}
            resizeMode="contain"
          />
        </View>

        {/* TITLE */}
        <Text className="text-[18px] font-bold text-slate-900 mb-2">
          {item.title}
        </Text>

        {/* DESC */}
        <Text className="text-slate-600 text-[14px] leading-6 mb-4">
          {item.desc}
        </Text>

        {/* BUTTON */}
        <TouchableOpacity>
          <Text className="text-[#0C477C] font-bold">Read More →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const WhyChooseUs = () => {
  return (
    <ScrollView
      className="bg-[#eef2f6] py-12 px-5"
      contentContainerStyle={{ alignItems: "center" }}
    >
      <View className="w-full max-w-[1200px]">
        {/* BADGE */}
        {/* <View className="self-center bg-blue-50 border border-blue-100 px-5 py-2 rounded-full mb-6">
          <Text className="text-[#0C477C] text-xs font-extrabold tracking-[2px]">
            WHY CHOOSE US
          </Text>
        </View> */}

        <View
          style={styles.heroBadge}
          className="self-center bg-blue-50 border border-blue-100 px-5 py-2 rounded-full mb-6"
        >
          <FontAwesome5 name="bolt" size={10} color="#B52020" />
          <Text style={styles.heroBadgeText}>WHY CHOOSE US</Text>
        </View>

        {/* HEADING */}
        <Text className="text-center text-[38px] leading-[48px] font-extrabold text-slate-900 mb-6">
          Why Choose <Text className="text-[#b91c1c]">Biz360?</Text>
        </Text>

        {/* SUBTITLE */}
        <View className="max-w-[750px] self-center mb-12">
          <Text className="text-center text-slate-600 text-[15px] leading-7">
            At Biz360, we provide innovative solutions and exceptional services
            that accelerate business growth with transparency, reliability, and
            seamless operations.
          </Text>
        </View>

        {/* GRID */}
        <View className="flex-row flex-wrap">
          {features.map((item, index) => (
            <FeatureCard item={item} key={index} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default WhyChooseUs;
