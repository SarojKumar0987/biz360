import img1 from "@/assets/images/graph.png";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Dimensions, Image, Text, TouchableOpacity, View } from "react-native";

// ---------------------- Explore Seller Card ----------------------
const SellerCard = ({ name, location, status }: any) => {
  return (
    <View
      style={{
        flexDirection: "row",
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderColor: "#E5E7EB",
        gap: 12,
      }}
    >
      <Image
        source={img1}
        style={{
          width: 55,
          height: 55,
          borderRadius: 10,
        }}
        resizeMode="contain"
      />

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "700",
            color: "#111",
            flexShrink: 1,
          }}
        >
          {name}
        </Text>

        <Text style={{ color: "#555", marginTop: 2 }}>{location}</Text>
        <Text style={{ color: "#6D28D9", marginTop: 6 }}>{status}</Text>
      </View>

      <TouchableOpacity
        style={{
          backgroundColor: "#6D28D9",
          paddingHorizontal: 14,
          paddingVertical: 8,
          borderRadius: 20,
          alignSelf: "center",
        }}
      >
        <Text style={{ color: "white", fontWeight: "600" }}>Explore</Text>
      </TouchableOpacity>
    </View>
  );
};

// ---------------------- Buyer Utility Item ----------------------
const UtilityItem = ({ label, color }: any) => {
  return (
    <View
      style={{
        backgroundColor: color,
        padding: 20,
        borderRadius: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 14,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Ionicons name="document-outline" size={26} color="white" />
        <Text
          style={{
            color: "white",
            fontSize: 16,
            fontWeight: "600",
            marginLeft: 12,
          }}
        >
          {label}
        </Text>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Ionicons name="download-outline" size={22} color="white" />
        <Text style={{ color: "white", marginLeft: 6 }}>Download</Text>
      </View>
    </View>
  );
};

// ---------------------- MAIN COMPONENT ----------------------
export default function ExploreSellerBuyerUtility() {
  const { width } = Dimensions.get("window");
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isLaptop = width >= 1024;

  const equalHeight = isTablet ? 600 : isLaptop ? 520 : undefined;

  return (
    <View
      className="flex-row flex-wrap justify-between"
    >
      {/* Explore Seller */}
      <View
        className={`${!isMobile ? "w-[48%]" : "w-[100%]"} mb-4`}
        style={{
          backgroundColor: "white",
          padding: 16,
          borderRadius: 18,
          marginBottom: 22,
          borderWidth: 1,
          borderColor: "#E5E7EB",
          alignSelf: "center",
          minHeight: equalHeight,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 20,
          }}
        >
          <Text style={{ fontSize: 20, fontWeight: "700" }}>
            Explore Seller
          </Text>
          <Text style={{ color: "#6D28D9", fontWeight: "600" }}>View all</Text>
        </View>

        <SellerCard
          name="Abc Traders & supplier"
          location="Kolkata, West Bengal"
          status="Following"
        />
        <SellerCard
          name="Abc Traders & supplier"
          location="Kolkata, West Bengal"
          status="Follow"
        />
        <SellerCard
          name="Abc Traders & supplier"
          location="Kolkata, West Bengal"
          status="Following"
        />
        <SellerCard
          name="Abc Traders & supplier"
          location="Kolkata, West Bengal"
          status="Follow"
        />
      </View>

      {/* Buyer Utility */}
      <View
        className={`${!isMobile ? "w-[48%]" : "w-[100%]"} mb-4`}
        style={{
          backgroundColor: "white",
          padding: 16,
          borderRadius: 18,
          borderWidth: 1,
          borderColor: "#E5E7EB",
          alignSelf: "center",
          minHeight: equalHeight,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 20,
          }}
        >
          <Text style={{ fontSize: 20, fontWeight: "700" }}>Buyer Utility</Text>
          <Text style={{ color: "#6D28D9", fontWeight: "600" }}>View all</Text>
        </View>

        <UtilityItem label="Download Invoices" color="#6D28D9" />
        <UtilityItem label="Dispute Status Tracker" color="#34D399" />
        <UtilityItem label="Order History Report" color="#EF4444" />
        <UtilityItem label="Purchase Analytics" color="#3B82F6" />
      </View>
    </View>
  );
}
