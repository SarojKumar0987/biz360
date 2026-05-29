import { Colors } from "@/constants/colors";
import { FontAwesome, FontAwesome6 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Linking, Text, TouchableOpacity, View } from "react-native";

interface OverviewProps {
  onSwitchTab: (tab: string) => void;
}

const Overview = ({ onSwitchTab }: OverviewProps) => {
  return (
    <View className="flex-col gap-5">
      {/* Three Column Layout on Desktop, Vertical on Mobile */}
      <View className="flex-col lg:flex-row gap-5 ">
        {/* Left Column */}
        <View className="lg:w-[24%] flex-col gap-4">
          <View className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">
              <FontAwesome6
                name="building"
                size={10}
                color={Colors.slate[300]}
              />{" "}
              Corporate Profile
            </Text>
            <View className="gap-3">
              <View>
                <Text className="text-[9px] font-bold text-slate-400 mb-0.5">
                  Legal Name
                </Text>
                <Text className="font-bold text-slate-800 text-xs">
                  Acme Industrial Technologies Pvt. Ltd.
                </Text>
              </View>
              <View>
                <Text className="text-[9px] font-bold text-slate-400 mb-0.5">
                  GSTIN
                </Text>
                <View className="bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200 self-start">
                  <Text className="font-mono font-bold text-slate-700 text-[10px]">
                    24ABCDE****F1Z5
                  </Text>
                </View>
              </View>
              <View>
                <Text className="text-[9px] font-bold text-slate-400 mb-0.5">
                  Verified Email
                </Text>
                <Text
                  className="font-semibold text-brand text-[10px]"
                  numberOfLines={1}
                >
                  <FontAwesome6
                    name="envelope-circle-check"
                    size={10}
                    color={Colors.emerald[500]}
                  />{" "}
                  sales@acmeindustries.com
                </Text>
              </View>
              <View className="border-t border-slate-100 pt-2 mt-2">
                <Text className="text-[9px] font-bold text-slate-400 mb-1">
                  Primary Address
                </Text>
                <View className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <Text className="font-medium text-slate-600 text-[11px] leading-relaxed">
                    Plot No. 45, GIDC Industrial Estate, Naroda, Ahmedabad,
                    Gujarat 382330, India
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
              <FontAwesome6 name="tags" size={10} color={Colors.slate[300]} />{" "}
              Core Competencies
            </Text>
            <View className="flex-row flex-wrap gap-1.5 mt-2">
              {["Industrial Pumps", "Steel Pipes", "Valves & Fittings"].map(
                (item) => (
                  <View
                    key={item}
                    className="bg-slate-50 border border-slate-200 px-2 py-1 rounded"
                  >
                    <Text className="text-slate-600 text-[10px] font-bold">
                      {item}
                    </Text>
                  </View>
                ),
              )}
            </View>
          </View>

          <View className="bg-slate-900 rounded-xl p-5 shadow-xl relative overflow-hidden border border-slate-800">
            <FontAwesome6
              name="gears"
              size={60}
              color="rgba(255,255,255,0.05)"
              className="absolute -right-5 -top-5"
            />
            <Text className="text-[9px] font-black text-blue-400 uppercase tracking-widest mb-1.5">
              Custom Fabrication
            </Text>
            <Text className="text-xs font-bold text-white mb-2 leading-tight">
              Need specialized industrial components?
            </Text>
            <Text className="text-[10px] text-slate-400 mb-4 leading-relaxed">
              Upload your CAD drawings. Our engineering team provides quotes
              within 24 hours.
            </Text>
            <TouchableOpacity
              onPress={() => onSwitchTab("contact")}
              className="bg-white py-2 rounded-lg items-center flex-row justify-center gap-1.5"
            >
              <Text className="text-slate-900 font-bold text-[11px]">
                Upload Drawings
              </Text>
              <FontAwesome6 name="upload" size={10} color={Colors.slate[900]} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Middle Column */}
        <View className="lg:w-[48%] flex-col gap-4">
          <View className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 relative overflow-hidden">
            <View className="absolute top-0 right-0 bg-emerald-500/10 border-b border-l border-emerald-500/20 px-3 py-1.5 rounded-bl-lg">
              <Text className="text-emerald-700 text-[9px] font-black uppercase tracking-widest">
                <FontAwesome name="star" size={8} color={Colors.amber[500]} />{" "}
                Biz360 Certified
              </Text>
            </View>

            <View className="flex-row justify-between items-center mb-4 mt-2 border-b border-slate-100 pb-3">
              <Text className="text-xl font-black text-slate-900">
                About The Company
              </Text>
              <TouchableOpacity
                onPress={() => Linking.openURL("https://www.acmeindustries.in")}
                className="bg-brand/5 border border-brand/10 px-3 py-1.5 rounded-md flex-row items-center gap-1.5"
              >
                <FontAwesome6
                  name="globe"
                  size={10}
                  color={Colors.brand.DEFAULT}
                />
                <Text className="text-[10px] font-bold text-brand">
                  Visit Website
                </Text>
              </TouchableOpacity>
            </View>

            <View className="gap-3">
              <Text className="text-slate-600 text-xs leading-relaxed font-medium text-justify">
                Acme Industrial Technologies Pvt. Ltd. stands at the forefront
                of precision engineering, delivering world-class industrial
                manufacturing solutions since our inception in 2012.
                Headquartered in Ahmedabad, Gujarat, we have rapidly evolved
                from a regional supplier into a pan-India manufacturing
                powerhouse, renowned for our unwavering commitment to quality
                and heavy-duty performance across the infrastructure sectors.
              </Text>
              <Text className="text-slate-600 text-xs leading-relaxed font-medium text-justify">
                Our sprawling 50,000 square foot manufacturing facility in the
                GIDC Industrial Estate is a testament to our commitment to scale
                and quality. Equipped with advanced CNC machining centers,
                automated assembly lines, and in-house hydro-testing
                laboratories, we maintain complete control over our production
                life-cycle.
              </Text>
            </View>

            <View className="bg-slate-50 border-l-4 border-brand p-3 rounded-r-lg mt-5 flex-row gap-2.5 shadow-inner">
              <FontAwesome6
                name="quote-left"
                size={20}
                color="rgba(12, 71, 124, 0.2)"
              />
              <Text className="text-xs text-brand font-semibold italic leading-relaxed flex-1">
                "Trusted enterprise supplier with a robust PAN India
                distribution network. Precision engineering for industrial
                growth."
              </Text>
            </View>

            <View className="flex-row gap-3 mt-5 border-t border-slate-100 pt-5">
              <View className="flex-1 bg-white p-4 rounded-lg border border-slate-200">
                <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2.5">
                  <FontAwesome6
                    name="gears"
                    size={10}
                    color={Colors.slate[300]}
                  />{" "}
                  Services Offered
                </Text>
                {[
                  "Industrial Manufacturing",
                  "Custom Fabrication",
                  "OEM Supply",
                  "Bulk Industrial Supply",
                ].map((s) => (
                  <View key={s} className="flex-row items-center mb-2">
                    <FontAwesome6
                      name="check"
                      size={10}
                      color={Colors.brand.DEFAULT}
                    />
                    <Text className="text-[11px] font-semibold text-slate-700 ml-1.5">
                      {s}
                    </Text>
                  </View>
                ))}
              </View>
              <View className="flex-1 bg-white p-4 rounded-lg border border-slate-200">
                <Text className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2.5">
                  <FontAwesome6
                    name="star"
                    size={10}
                    color={Colors.slate[300]}
                  />{" "}
                  Highlights
                </Text>
                {[
                  { t: "ISO 9001:2015", i: "award", c: "#f59e0b" },
                  { t: "PAN India Delivery", i: "truck-fast", c: "#3b82f6" },
                  { t: "24x7 Support", i: "headset", c: "#10b981" },
                  { t: "Export Ready", i: "ship", c: "#64748b" },
                ].map((h) => (
                  <View key={h.t} className="flex-row items-center mb-2">
                    <FontAwesome6 name={h.i as any} size={10} color={h.c} />
                    <Text className="text-[11px] font-semibold text-slate-700 ml-1.5">
                      {h.t}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => onSwitchTab("biztrust")}
            className="rounded-xl overflow-hidden shadow-sm"
          >
            <LinearGradient
              colors={["#0C477C", "#082f54"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              className="p-5 md:p-6 flex-row items-center justify-between gap-5"
            >
              <FontAwesome6
                name="shield-halved"
                size={70}
                color="rgba(255,255,255,0.05)"
                className="absolute -right-5 -top-5"
              />
              <View className="flex-1">
                <Text className="text-[9px] text-blue-300 font-black uppercase tracking-widest mb-1">
                  Biz360 Trade Protection
                </Text>
                <Text className="text-sm font-bold text-white leading-tight mb-1">
                  Trade with Confidence. 100% Payment Protection.
                </Text>
                <Text className="text-[10px] text-blue-100 font-medium">
                  Execute your PO through Biz360 to unlock guaranteed milestone
                  payments.
                </Text>
              </View>
              <View className="bg-white px-4 py-2 rounded-lg">
                <Text className="text-brand font-bold text-[11px]">
                  Learn More
                </Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Right Column */}
        <View className="lg:w-[24%] flex-col gap-4">
          <View className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">
              Contact Person
            </Text>
            <View className="flex-row items-center gap-3 mb-3">
              <View className="w-10 h-10 rounded-full bg-brand items-center justify-center shadow-inner">
                <Text className="text-white font-bold text-base">RP</Text>
              </View>
              <View>
                <Text className="font-bold text-xs text-slate-900">
                  Rajesh Patel
                </Text>
                <Text className="text-[9px] font-medium text-slate-500">
                  Sales Director
                </Text>
              </View>
            </View>
            <View className="gap-1.5">
              <TouchableOpacity className="bg-slate-50 p-2 rounded-lg border border-slate-100 flex-row items-center gap-2">
                <FontAwesome6
                  name="envelope"
                  size={10}
                  color={Colors.slate[400]}
                />
                <Text
                  className="text-[11px] font-medium text-slate-600"
                  numberOfLines={1}
                >
                  rajesh.patel@acmeindustries.com
                </Text>
              </TouchableOpacity>
              <TouchableOpacity className="bg-slate-50 p-2 rounded-lg border border-slate-100 flex-row items-center gap-2">
                <FontAwesome6
                  name="whatsapp"
                  size={12}
                  color={Colors.whatsapp}
                />
                <Text className="text-[11px] font-medium text-slate-600">
                  +91 98765 43210
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
            <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">
              <FontAwesome6
                name="folder-open"
                size={10}
                color={Colors.slate[300]}
              />{" "}
              Download Center
            </Text>
            <View className="gap-2">
              {["Company Profile", "Product Catalog '26"].map((d) => (
                <TouchableOpacity
                  key={d}
                  className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg flex-row justify-between items-center"
                >
                  <View className="flex-row items-center gap-1.5">
                    <FontAwesome6
                      name="file-pdf"
                      size={12}
                      color={Colors.accent.DEFAULT}
                    />
                    <Text className="text-[10px] font-bold text-slate-700">
                      {d}
                    </Text>
                  </View>
                  <FontAwesome6
                    name="download"
                    size={10}
                    color={Colors.slate[400]}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex-1">
            <Text className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">
              Business Terms
            </Text>
            <View className="gap-3">
              <View>
                <Text className="text-[9px] font-bold text-slate-400 mb-0.5">
                  Response Time
                </Text>
                <View className="flex-row items-center">
                  <FontAwesome6
                    name="clock"
                    size={10}
                    color={Colors.amber[500]}
                  />
                  <Text className="text-[11px] font-semibold text-slate-800 ml-1.5">
                    Under 2 Hours
                  </Text>
                </View>
              </View>
              <View>
                <Text className="text-[9px] font-bold text-slate-400 mb-0.5">
                  Payment Terms
                </Text>
                <Text className="text-[11px] font-semibold text-slate-800 leading-snug">
                  30% Advance, Balance Against Dispatch
                </Text>
              </View>
              <View>
                <Text className="text-[9px] font-bold text-slate-400 mb-0.5">
                  Credit Eligibility
                </Text>
                <Text className="text-[11px] font-semibold text-emerald-600">
                  60-Day Terms Available via Biz360
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default Overview;
