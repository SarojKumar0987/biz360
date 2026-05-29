import CustomButton from "@/components/custom/CustomButton";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

interface ProgramCardProps {
  item: any;
  businessId: string | null;
  onView: (item: any) => void;
  onJoin?: (id: string) => void;
  formatDate: (date?: string | null) => string;
  loading: boolean;
  formPublic?: boolean;
}

const ProgramCard: React.FC<ProgramCardProps> = ({
  item,
  businessId,
  onView,
  onJoin,
  formatDate,
  loading,
  formPublic = false,
}) => {
  const [showOverview, setShowOverview] = useState<boolean>(false);
  const [showHighlights, setShowHighlights] = useState<boolean>(false);
  const isAnchor = item.anchor_id === businessId;
  const clickType = item && item?.is_joined ? "Joined Program" : "Join";

  return (
    <View className="w-full sm:w-[48%] md:w-[48%] lg:w-[32%] p-2 flex">
      {/* OUTER GLOW */}
      <LinearGradient
        colors={["#eef2ff", "#f8fafc", "#eef2ff"]}
        className="rounded-[28px] p-[1.5px] flex-1"
      >
        {/* MAIN CARD */}
        <View
          className="bg-white rounded-2xl p-4 sm:p-5 flex flex-col h-full"
          style={{
            minHeight: 420,
            shadowColor: "#6366f1",
            shadowOpacity: 0.15,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 8 },
            elevation: 8,
          }}
        >
          {/* HEADER */}
          <View className="flex-row items-start justify-between mb-4">
            <View className="flex-row flex-1">
              {/* LOGO */}
              <View
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full mr-3 items-center justify-center overflow-hidden"
                style={{
                  backgroundColor: "#eef2ff",
                  shadowColor: "#6366f1",
                  shadowOpacity: 0.2,
                  shadowRadius: 8,
                  shadowOffset: { width: 0, height: 4 },
                  elevation: 4,
                }}
              >
                {item.program_logo ? (
                  <Image
                    source={{
                      uri: `https://giuat.antworksmoney.in/storage/${item.program_logo}`,
                    }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : (
                  <Text className="text-indigo-600 font-bold text-lg">
                    {item.program_name?.charAt(0)}
                  </Text>
                )}
              </View>

              <View className="flex-1">
                <Text className="text-[16px] sm:text-[17px] font-bold text-gray-900">
                  {item.program_name}
                </Text>
                <Text className="text-gray-400 text-[11px] mt-1">
                  Program Code • {item.program_code}
                </Text>
              </View>
            </View>

            {/* STATUS BADGE */}
            <LinearGradient
              colors={["#ecfdf5", "#d1fae5"]}
              style={{
                borderRadius: 999,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}
            >
              <Text className="text-emerald-700 text-[10px] font-bold">
                {item.program_status}
              </Text>
            </LinearGradient>
          </View>

          {/* FLEX CONTENT AREA */}
          <View className="flex-grow">
            {/* TIMELINE + MEMBERS */}
            <View
              className="p-3 sm:p-4 rounded-xl mb-4"
              style={{
                backgroundColor: "#f8fafc",
                shadowColor: "#000",
                shadowOpacity: 0.04,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 4 },
                elevation: 2,
              }}
            >
              <View className="flex-row justify-between">
                <View>
                  <Text className="text-[10px] text-gray-500 mb-1">
                    TIMELINE
                  </Text>
                  <Text className="text-xs sm:text-sm font-semibold text-gray-800">
                    {formatDate(item.start_date)} → {formatDate(item.end_date)}
                  </Text>
                </View>

                <View className="items-end">
                  <Text className="text-[10px] text-gray-500 mb-1">
                    MEMBERS
                  </Text>
                  <Text className="text-xs sm:text-sm font-semibold text-gray-800">
                    {item.current_member_count} / {item.max_members}
                  </Text>
                </View>
              </View>
            </View>

            {/* OVERVIEW */}
            <View className="mb-4">
              <TouchableOpacity
                onPress={() => setShowOverview(!showOverview)}
                activeOpacity={0.8}
                className="flex-row justify-between items-center mb-1"
              >
                <Text className="font-semibold text-gray-900 text-sm">
                  Overview
                </Text>

                <Text className="text-indigo-600 text-xs font-semibold">
                  {showOverview ? "See less ▲" : "See more ▼"}
                </Text>
              </TouchableOpacity>

              <Text
                numberOfLines={showOverview ? undefined : 2}
                className="text-gray-600 text-xs sm:text-sm leading-5"
              >
                {item.program_description || "No description available"}
              </Text>
            </View>

            {/* HIGHLIGHTS */}
            <View className="mb-4">
              <TouchableOpacity
                onPress={() => setShowHighlights(!showHighlights)}
                activeOpacity={0.8}
                className="flex-row justify-between items-center mb-2"
              >
                <Text className="font-semibold text-gray-900 text-sm">
                  Highlights
                </Text>

                <Text className="text-indigo-600 text-xs font-semibold">
                  {showHighlights ? "See less ▲" : "See more ▼"}
                </Text>
              </TouchableOpacity>

              <View>
                {item.program_highlights?.length > 0 ? (
                  item.program_highlights
                    .slice(
                      0,
                      showHighlights ? item.program_highlights.length : 2,
                    )
                    .map((h: string) => (
                      <Text
                        key={h}
                        className="text-gray-700 text-xs sm:text-sm"
                      >
                        • {h}
                      </Text>
                    ))
                ) : (
                  <Text className="text-gray-400 text-xs">
                    No highlights available
                  </Text>
                )}
              </View>
            </View>

            <View className="h-[1px] bg-gray-100 my-4" />

            {/* ANCHOR */}
            <Text className="font-semibold text-gray-900 text-sm">Anchor</Text>
            <Text className="text-gray-600 text-xs sm:text-sm mb-4">
              {item.anchor_name || "Business Name"} ({item.anchor_gst || "GST"})
            </Text>
          </View>

          {/* BUTTONS */}
          <View className="flex-row gap-2 mt-auto">
            {/* VIEW BUTTON */}
            <View className="flex-1">
              <CustomButton
                title="View"
                // loading={loading}
                gradient={false}
                onPress={() => onView(item)}
              />
            </View>
            {/* JOIN BUTTON */}

            {/* ===== JOIN BUTTON (ALWAYS) ===== */}
            {!isAnchor && !formPublic && (
              <View className="flex-1">
                {item?.is_joined ? (
                  <Text className="text-green-600 font-bold text-center py-3">
                    Joined Program
                  </Text>
                ) : (
                  <CustomButton
                    title={clickType}
                    color="#10b981"
                    loading={loading}
                    gradient={false}
                    onPress={() => onJoin?.(item.program_id)}
                  />
                )}
              </View>
            )}
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

export default ProgramCard;
