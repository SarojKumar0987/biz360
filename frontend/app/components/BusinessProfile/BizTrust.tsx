import { Colors } from "@/constants/colors";
import { FontAwesome, FontAwesome6 } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

const BizTrust = () => {
  return (
    <View className="flex-col lg:flex-row gap-5">
      {/* Left Column - Metrics */}
      <View className="lg:w-[65%] flex-col gap-5">
        <View className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <View className="flex-row items-center gap-2 mb-1.5">
            <FontAwesome6
              name="chart-line"
              size={18}
              color={Colors.brand.DEFAULT}
            />
            <Text className="text-xl font-black text-slate-900">
              Platform Integrity Index
            </Text>
          </View>
          <Text className="text-[11px] text-slate-500 mb-5 font-medium border-b border-slate-100 pb-4">
            Audited behavioral metrics based on Acme's historical trading on
            Biz360.
          </Text>

          <View className="flex-col md:flex-row gap-4 mb-6">
            <View className="flex-1 bg-slate-50/80 rounded-xl p-4 border border-slate-100">
              <View className="flex-row items-center gap-1.5 mb-3">
                <FontAwesome6
                  name="box-open"
                  size={12}
                  color={Colors.brand.DEFAULT}
                />
                <Text className="text-[9px] font-black text-brand uppercase tracking-widest">
                  Supplier Performance
                </Text>
              </View>
              <View className="flex-row justify-between items-end mb-4">
                <View>
                  <Text className="text-[9px] text-slate-500 font-bold mb-0.5">
                    Orders Fulfilled
                  </Text>
                  <Text className="text-2xl font-black text-slate-800">
                    1,245
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-[9px] text-slate-500 font-bold mb-0.5">
                    Repeat Buyers
                  </Text>
                  <Text className="text-lg font-black text-brand">74%</Text>
                </View>
              </View>
              <View className="gap-3">
                {[
                  {
                    label: "On-Time Dispatch",
                    value: "98.5%",
                    color: "bg-emerald-500",
                  },
                  {
                    label: "RFQ Response Rate",
                    value: "95.0%",
                    color: "bg-blue-500",
                  },
                  { label: "Defect Rate", value: "0.2%", color: "bg-accent" },
                ].map((m) => (
                  <View key={m.label}>
                    <View className="flex-row justify-between mb-1">
                      <Text className="text-[8px] font-bold text-slate-600">
                        {m.label}
                      </Text>
                      <Text className="text-[8px] font-bold text-slate-800">
                        {m.value}
                      </Text>
                    </View>
                    <View className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <View
                        className={`h-full ${m.color}`}
                        style={{ width: m.value }}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <View className="flex-1 bg-slate-50/80 rounded-xl p-4 border border-slate-100">
              <View className="flex-row items-center gap-1.5 mb-3">
                <FontAwesome6
                  name="cart-shopping"
                  size={12}
                  color={Colors.accent.DEFAULT}
                />
                <Text className="text-[9px] font-black text-accent uppercase tracking-widest">
                  Buyer Performance
                </Text>
              </View>
              <View className="flex-row justify-between items-end mb-4">
                <View>
                  <Text className="text-[9px] text-slate-500 font-bold mb-0.5">
                    POs Executed
                  </Text>
                  <Text className="text-2xl font-black text-slate-800">
                    85+
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-[9px] text-slate-500 font-bold mb-0.5">
                    Avg Settlement
                  </Text>
                  <Text className="text-lg font-black text-emerald-600">
                    14 Days
                  </Text>
                </View>
              </View>
              <View className="gap-3">
                {[
                  {
                    label: "On-Time Payment",
                    value: "100%",
                    color: "bg-emerald-500",
                  },
                  {
                    label: "Contract Fulfillment",
                    value: "100%",
                    color: "bg-blue-500",
                  },
                  {
                    label: "Trade Dispute Rate",
                    value: "0.0%",
                    color: "bg-emerald-500",
                  },
                ].map((m) => (
                  <View key={m.label}>
                    <View className="flex-row justify-between mb-1">
                      <Text className="text-[8px] font-bold text-slate-600">
                        {m.label}
                      </Text>
                      <Text className="text-[8px] font-bold text-slate-800">
                        {m.value}
                      </Text>
                    </View>
                    <View className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <View
                        className={`h-full ${m.color}`}
                        style={{ width: m.value }}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex-row gap-3">
            <View className="w-10 h-10 rounded-full bg-white items-center justify-center shadow-sm border border-blue-200">
              <FontAwesome6
                name="bolt"
                size={16}
                color={Colors.bharat.orange}
              />
            </View>
            <View className="flex-1">
              <View className="flex-row items-center gap-1.5 mb-1">
                <Text className="text-xs font-black text-bharat-blue tracking-tight">
                  BHARAT
                  <Text className="font-semibold text-bharat-green">
                    CONNECT
                  </Text>
                </Text>
                <View className="h-3 w-px bg-slate-300" />
                <Text className="text-[8px] text-slate-400 uppercase tracking-widest">
                  Enterprise Partner
                </Text>
              </View>
              <Text className="text-[10px] text-slate-600 font-medium leading-relaxed">
                This business utilizes Bharat Connect for 100% of its B2B
                transactions. Secure volume processed with zero default history.
              </Text>
            </View>
          </View>
        </View>

        <View className="bg-slate-900 rounded-2xl p-6 relative overflow-hidden">
          <View className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl" />
          <View className="flex-row items-center gap-3 mb-6">
            <View className="w-10 h-10 rounded-lg bg-emerald-500/20 border border-emerald-500/30 items-center justify-center">
              <FontAwesome6 name="shield-check" size={18} color="#34d399" />
            </View>
            <View>
              <Text className="text-xl font-black text-white tracking-tight">
                Identity Index
              </Text>
              <Text className="text-slate-400 text-[10px] font-medium mt-0.5">
                Documents securely vaulted.
              </Text>
            </View>
          </View>

          <View className="gap-3">
            {[
              {
                label: "GST Registration",
                sub: "24ABCDE****F1Z5",
                badge: "Govt Database Match",
                icon: "circle-check",
                color: "text-emerald-400",
              },
              {
                label: "Bank Account KYC",
                sub: "HDFC Bank • A/c: 5020******5432",
                badge: "Financial KYC Verified",
                icon: "circle-check",
                color: "text-blue-400",
              },
              {
                label: "Physical Address",
                sub: "Operations Verified",
                icon: "circle-check",
                color: "text-emerald-400",
              },
            ].map((i) => (
              <View
                key={i.label}
                className="bg-white/5 border border-white/10 rounded-lg p-4 flex-row justify-between items-center"
              >
                <View>
                  <Text className="font-bold text-xs text-white mb-0.5">
                    {i.label}
                  </Text>
                  <Text className="text-[9px] text-slate-400 uppercase tracking-widest font-mono font-bold mt-1">
                    {i.sub}
                  </Text>
                </View>
                <View className="flex-row items-center gap-2">
                  {i.badge && (
                    <Text className={`text-[9px] font-bold ${i.color}`}>
                      {i.badge}
                    </Text>
                  )}
                  <FontAwesome6
                    name={i.icon as any}
                    size={16}
                    color={
                      i.color === "text-emerald-400" ? "#34d399" : "#60a5fa"
                    }
                  />
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Right Column - Reviews & Certs */}
      <View className="lg:w-[32%] flex-col gap-5">
        <View className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex-1">
          <View className="flex-row justify-between items-center mb-5 border-b border-slate-100 pb-3">
            <View className="flex-row items-center gap-1.5">
              <FontAwesome name="star" size={14} color={Colors.amber[500]} />
              <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Buyer Reviews
              </Text>
            </View>
            <Text className="text-[9px] font-bold text-slate-400">
              124 Verified Reviews
            </Text>
          </View>

          <View className="flex-row items-center gap-4 mb-6">
            <Text className="text-5xl font-black text-slate-900 tracking-tight">
              4.8
            </Text>
            <View>
              <View className="flex-row gap-0.5">
                {[1, 2, 3, 4].map((i) => (
                  <FontAwesome key={i} name="star" size={16} color="#fbbf24" />
                ))}
                <FontAwesome name="star-half-full" size={16} color="#fbbf24" />
              </View>
              <Text className="text-[10px] font-medium text-slate-500 mt-1">
                Based on platform purchases
              </Text>
            </View>
          </View>

          <View className="gap-2 mb-6">
            {[
              { label: "5 Star", width: "80%", count: 98 },
              { label: "4 Star", width: "15%", count: 20 },
              { label: "3 Star", width: "3%", count: 4 },
            ].map((r) => (
              <View key={r.label} className="flex-row items-center gap-2">
                <Text className="w-8 text-[9px] font-bold text-slate-600">
                  {r.label}
                </Text>
                <View className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <View
                    className="h-full bg-amber-400"
                    style={{ width: r.width }}
                  />
                </View>
                <Text className="w-5 text-right text-[9px] font-bold text-slate-600">
                  {r.count}
                </Text>
              </View>
            ))}
          </View>

          <View className="gap-3">
            {[
              {
                name: "Manish K.",
                org: "L&T",
                rating: 5,
                text: "Procured 50 units of centrifugal pumps. Exceptional build quality.",
              },
              {
                name: "Rahul P.",
                org: "Reliance",
                rating: 4.5,
                text: "Delivered 5000 meters of SS304 pipes accurately. Top-tier supplier.",
              },
            ].map((rev, idx) => (
              <View
                key={idx}
                className="bg-slate-50 rounded-lg p-4 border border-slate-100"
              >
                <View className="flex-row justify-between items-center mb-2">
                  <View className="flex-row items-center gap-2">
                    <View className="w-6 h-6 rounded-full bg-brand/10 items-center justify-center border border-brand/20">
                      <Text className="text-brand font-black text-[9px]">
                        {rev.name[0]}
                      </Text>
                    </View>
                    <View>
                      <Text className="text-[10px] font-bold text-slate-800">
                        {rev.name}{" "}
                        <Text className="text-[8px] text-slate-400 font-medium ml-0.5">
                          • {rev.org}
                        </Text>
                      </Text>
                      <View className="flex-row gap-0.5 mt-0.5">
                        {[1, 2, 3, 4].map((i) => (
                          <FontAwesome
                            key={i}
                            name="star"
                            size={8}
                            color="#fbbf24"
                          />
                        ))}
                      </View>
                    </View>
                  </View>
                  <View className="bg-emerald-100 px-1.5 py-0.5 rounded">
                    <Text className="text-[7px] text-emerald-600 font-bold">
                      Verified
                    </Text>
                  </View>
                </View>
                <Text
                  className="text-[10px] text-slate-700 italic leading-relaxed"
                  numberOfLines={2}
                >
                  "{rev.text}"
                </Text>
              </View>
            ))}
          </View>

          <TouchableOpacity className="bg-slate-900 py-3 rounded-lg items-center mt-3 shadow-md">
            <Text className="text-white font-bold text-[11px]">
              See All 124 Reviews
            </Text>
          </TouchableOpacity>
        </View>

        <View className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">
            <FontAwesome6 name="award" size={10} color={Colors.amber[500]} />{" "}
            Certifications
          </Text>
          <View className="gap-2.5">
            {["ISO 9001:2015", "MSME Registered", "CE Certified"].map((c) => (
              <View
                key={c}
                className="flex-row items-center justify-between bg-slate-50 p-2.5 rounded-lg border border-slate-100"
              >
                <View className="flex-row items-center gap-2.5">
                  <FontAwesome6
                    name="certificate"
                    size={12}
                    color={Colors.amber[500]}
                  />
                  <Text className="text-xs font-bold text-slate-800">{c}</Text>
                </View>
                <FontAwesome6 name="check" size={12} color="#10b981" />
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
};

export default BizTrust;
