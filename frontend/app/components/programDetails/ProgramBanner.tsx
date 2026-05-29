/// ProgramBanner.tsx

import { formatDateAndTime } from "@/utility/commonMethod";
import { LinearGradient } from "expo-linear-gradient";
import { BadgeInfo, Building2, CalendarDays } from "lucide-react-native";
import React from "react";
import { ImageBackground, Text, View } from "react-native";

const ProgramBanner = ({ data }: any) => {
  return (
    <ImageBackground
      source={{
        uri:
          data?.program_logo_url ||
          "https://images.unsplash.com/photo-1500937386664-56d1dfef3854",
      }}
      imageStyle={{
        borderRadius: 28,
      }}
      className="mx-4 mt-24 h-[320px] overflow-hidden rounded-[28px]"
    >
      <LinearGradient
        colors={[
          "rgba(10, 92, 54, 0.95)",
          "rgba(10, 92, 54, 0.85)",
          "rgba(10, 92, 54, 0.14)",
          "rgba(10, 92, 54, 0)",
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        className="flex-1 rounded-[28px] p-7"
      >
        <View
          className="self-start rounded-full px-4 py-2"
          style={{
            backgroundColor: "rgba(250, 246, 0, 0.18)",
            borderWidth: 1,
            borderColor: "rgba(250, 246, 0, 0.35)",
          }}
        >
          <Text className="text-xs font-bold" style={{ color: "#FAF600" }}>
            {data?.program_type || "FINANCING"} PROGRAM
          </Text>
        </View>

        <View className="mt-8 w-[65%]">
          <Text className=" text-2xl text-white   font-bold leading-[48px] ">
            {data?.program_name || "AgriGrow Financing Program"}
          </Text>

          <Text className="mt-4 text-base text-white  leading-7 ">
            {data?.program_description ||
              "Empowering agri-businesses with flexible financing solutions to grow, sustain and thrive."}
          </Text>
        </View>

        <View
          className="mt-4 self-start flex-row flex-wrap gap-4 rounded-2xl border p-3 "
          style={{
            backgroundColor: "#FFFFFF15",
            borderColor: "#186541",
          }}
        >
          {/* Active Program */}
          <View className="flex-row items-center rounded-2xl bg-[#FFFFFF10]">
            <View
              className="mr-3 rounded-full p-2"
              style={{ backgroundColor: "#186541" }}
            >
              <CalendarDays size={18} color="#FFFFFF" />
            </View>

            <View>
              <Text className="text-xs text-white">Active Program</Text>

              <Text className="mt-1 text-sm text-white  font-semibold">
                {formatDateAndTime(data?.created_at)}
              </Text>
            </View>
          </View>

          {/* Administered By */}
          <View className="flex-row items-center rounded-2xl bg-[#FFFFFF10] ">
            <View
              className="mr-3 rounded-full  p-2"
              style={{ backgroundColor: "#186541" }}
            >
              <Building2 size={18} color="#FFFFFF" />
            </View>

            <View>
              <Text className="text-xs text-white">Administered By</Text>

              <Text className="mt-1 text-sm text-white  font-semibold">
                {data?.anchor_name || ""}
              </Text>
            </View>
          </View>

          {/* Program Code */}
          <View className="flex-row items-center rounded-2xl bg-[#FFFFFF10] ">
            <View
              className="mr-3 rounded-full  p-2"
              style={{ backgroundColor: "#186541" }}
            >
              <BadgeInfo size={18} color="#FFFFFF" />
            </View>

            <View>
              <Text className="text-xs text-white">Program Code</Text>

              <Text className="mt-1 text-sm text-white  font-semibold ">
                {data?.program_code || ""}
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </ImageBackground>
  );
};

export default ProgramBanner;
