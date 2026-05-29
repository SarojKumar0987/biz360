import React from "react";

import { Image, Text, TouchableOpacity, View } from "react-native";

import { FontAwesome5, Ionicons, MaterialIcons } from "@expo/vector-icons";

const PromoBanner = () => {
  return (
    <View
      className="
        bg-slate-900
        overflow-hidden
        relative
        mt-14
      "
    >
      {/* BG IMAGE */}
      <Image
        source={{
          uri: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80",
        }}
        className="
          absolute
          right-0
          top-0
          w-[55%]
          h-full
          opacity-20
        "
        resizeMode="cover"
      />

      {/* OVERLAY */}
      <View
        className="
          absolute
          inset-0
          bg-gradient-to-r
          from-slate-950
          via-slate-900/95
          to-slate-900/40
        "
      />

      <View
        className="
          flex-row
          min-h-[420px]
        "
      >
        {/* LEFT */}
        <View
          className="
            flex-1
            px-10
            py-12
            justify-center
          "
        >
          {/* TAG */}
          <View
            className="
              self-start
              flex-row
              items-center
              bg-white/10
              border
              border-white/20
              px-4
              py-2
              rounded-full
              mb-5
            "
          >
            <Ionicons name="rocket" size={12} color="#ef4444" />

            <Text
              className="
                text-white
                text-[11px]
                font-black
                uppercase
                tracking-widest
                ml-2
              "
            >
              Seller Ecosystem
            </Text>
          </View>

          {/* TITLE */}
          <Text
            className="
              text-[52px]
              font-black
              text-white
              leading-[62px]
              max-w-[650px]
            "
          >
            Transform into a{" "}
            <Text className="text-orange-400">Digital Powerhouse</Text>
          </Text>

          {/* DESC */}
          <Text
            className="
              text-slate-300
              text-[17px]
              leading-8
              mt-6
              max-w-[650px]
            "
          >
            Create a verified digital storefront, receive B2B RFQs directly, and
            automate billing with smart Tally ERP integration.
          </Text>

          {/* FEATURES */}
          <View className="flex-row mt-8 gap-16">
            {/* ITEM */}
            <View className="flex-row items-center">
              <View
                className="
                  w-11
                  h-11
                  rounded-xl
                  bg-emerald-500/20
                  items-center
                  justify-center
                  mr-3
                "
              >
                <FontAwesome5 name="users" size={14} color="#4ade80" />
              </View>

              <Text
                className="
                  text-white
                  font-bold
                  text-[15px]
                "
              >
                15K+ Buyers
              </Text>
            </View>

            {/* ITEM */}
            <View className="flex-row items-center">
              <View
                className="
                  w-11
                  h-11
                  rounded-xl
                  bg-blue-500/20
                  items-center
                  justify-center
                  mr-3
                "
              >
                <Ionicons name="flash" size={16} color="#60a5fa" />
              </View>

              <Text
                className="
                  text-white
                  font-bold
                  text-[15px]
                "
              >
                Bharat Connect
              </Text>
            </View>
          </View>

          {/* CTA */}

          <TouchableOpacity
            activeOpacity={0.9}
            className="
    bg-white
    self-start
    px-8
    h-[58px]
    rounded-2xl
    flex-row
    items-center
    justify-center
    mt-10
  "
            style={{
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 4,
              },
              shadowOpacity: 0.12,
              shadowRadius: 10,
              elevation: 5,
            }}
          >
            <Text
              className="
      text-slate-900
      font-black
      text-[16px]
      leading-none
    "
            >
              Launch Storefront
            </Text>

            <Ionicons
              name="arrow-forward"
              size={18}
              color="#0f172a"
              style={{ marginLeft: 10 }}
            />
          </TouchableOpacity>
        </View>

        {/* RIGHT */}

        {/* RIGHT */}
        <View
          className="
    flex-1
    relative
    hidden
    lg:flex
    overflow-hidden
  "
        >
          {/* BG IMAGE */}
          <Image
            source={{
              uri: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80",
            }}
            className="
      absolute
      inset-0
      w-full
      h-full
      opacity-25
    "
            resizeMode="cover"
          />

          {/* OVERLAY */}
          <View
            className="
      absolute
      inset-0
      bg-gradient-to-l
      from-transparent
      via-slate-900/20
      to-slate-900
    "
          />

          {/* CARD 1 */}
          <View
            className="
      absolute
      top-[22%]
      left-[10%]
      bg-white/10
      border
      border-white/20
      rounded-xl
      px-6
      py-5
      w-[320px]
    "
            style={{
              backdropFilter: "blur(14px)",
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 8,
              },
              shadowOpacity: 0.18,
              shadowRadius: 18,
              elevation: 10,
            }}
          >
            <View className="flex-row items-center mb-5">
              <View
                className="
          w-14
          h-14
          rounded-sm
          bg-emerald-500
          items-center
          justify-center
          mr-4
        "
              >
                <Ionicons name="checkmark" size={24} color="#fff" />
              </View>

              <View>
                <Text
                  className="
            text-white
            font-black
            text-[16px]
          "
                >
                  New Bulk Order
                </Text>

                <Text
                  className="
            text-slate-300
            text-[13px]
            mt-1
          "
                >
                  Enterprise Procurement
                </Text>
              </View>
            </View>

            <View
              className="
        bg-black/30
        rounded-md
        px-5
        py-4
      "
            >
              <View className="flex-row justify-between items-center">
                <Text
                  className="
            text-slate-200
            font-bold
            text-[13px]
          "
                >
                  500 Units
                </Text>

                <Text
                  className="
            text-emerald-300
            font-black
            text-[16px]
          "
                >
                  ₹4,50,000
                </Text>
              </View>
            </View>
          </View>

          {/* CARD 2 */}
          <View
            className="
      absolute
      bottom-[18%]
      right-[12%]
      bg-white/10
      border
      border-white/20
      rounded-xl
      px-6
      py-5
      w-[300px]
    "
            style={{
              backdropFilter: "blur(14px)",
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 8,
              },
              shadowOpacity: 0.18,
              shadowRadius: 18,
              elevation: 10,
            }}
          >
            <View className="flex-row items-center">
              <View
                className="
          w-14
          h-14
          rounded-sm
          bg-amber-500
          items-center
          justify-center
          mr-4
        "
              >
                <MaterialIcons name="bolt" size={24} color="#fff" />
              </View>

              <View>
                <Text
                  className="
            text-white
            font-black
            text-[16px]
          "
                >
                  Payout Initiated
                </Text>

                <Text
                  className="
            text-slate-300
            text-[13px]
            mt-1
          "
                >
                  Bharat Connect Flow
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default PromoBanner;
