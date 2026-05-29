import FormTextInput from "@/components/formsComponents/FormTextInput";
import { FontAwesome6 } from "@expo/vector-icons";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

export const products = [
  {
    sku: "ACP-PUMP-100",
    name: "Industrial Centrifugal Water Pump",
    category: "Industrial Pumps",
    price: "12,500",
    priceType: "Starting From",
    moq: "1 Piece",
    stock: "125 In Stock",
    unit: "Piece",
    img: "https://images.unsplash.com/photo-1610419266164-32b07cc56fb8?auto=format&fit=crop&w=400&q=80",
    badge: "Direct Buy",
    badgeColor: "bg-emerald-500",
    desc: "Heavy-duty centrifugal pump designed for industrial fluid transfer applications.",
    hsn: "84137090",
    gst: "18%",
    attr: "Material: Cast Iron\nPower: 5 HP\nVoltage: 440V",
  },
  {
    sku: "ACP-PIPE-200",
    name: "Stainless Steel Industrial Pipes (SS304)",
    category: "Pipes & Fittings",
    price: "320.00",
    priceType: "Fixed Price",
    moq: "10 Meters",
    stock: "5000 In Stock",
    unit: "Meter",
    img: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=400&q=80",
    badge: "Top Seller",
    badgeColor: "bg-amber-500",
    desc: "Premium quality stainless steel pipes suitable for industrial infrastructure projects.",
    hsn: "73064000",
    gst: "18%",
    attr: "Material: SS304\nThickness: 3mm\nDiameter: 4 Inch",
  },
  {
    sku: "ACP-VALVE-300",
    name: "High Pressure Industrial Valve Assembly",
    category: "Valves & Fittings",
    price: "2,850",
    priceType: "Starting From",
    moq: "5 Pieces",
    stock: "420 In Stock",
    unit: "Piece",
    img: "https://images.unsplash.com/photo-1565439399-db0b299e5a1b?auto=format&fit=crop&w=400&q=80",
    badge: "Negotiable",
    badgeColor: "bg-blue-500",
    desc: "High-pressure industrial valve assembly engineered for industrial applications.",
    hsn: "84818030",
    gst: "18%",
    attr: "Pressure Rating: 150 PSI\nMaterial: Stainless Steel",
  },
  {
    sku: "ACP-PUMP-105",
    name: "Submersible Borewell Pump 5HP",
    category: "Industrial Pumps",
    price: "18,500",
    priceType: "Fixed",
    moq: "2 Pieces",
    stock: "50 In Stock",
    unit: "Piece",
    img: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=400&q=80",
    badge: "Direct Buy",
    badgeColor: "bg-emerald-500",
    desc: "High efficiency submersible pump for deep borewells.",
    hsn: "84137090",
    gst: "18%",
    attr: "Material: SS\nPower: 5 HP",
  },
  {
    sku: "ACP-FIT-400",
    name: "Industrial Forged Steel Flanges",
    category: "Pipes & Fittings",
    price: "450",
    priceType: "Starting From",
    moq: "20 Pieces",
    stock: "1500 In Stock",
    unit: "Piece",
    img: "https://images.unsplash.com/photo-1530982011887-3cc11cc85693?auto=format&fit=crop&w=400&q=80",
    badge: "Negotiable",
    badgeColor: "bg-blue-500",
    desc: "Forged steel flanges for high-pressure pipeline connections.",
    hsn: "73072100",
    gst: "18%",
    attr: "Material: Carbon Steel\nClass: 150#",
  },
  {
    sku: "ACP-HOSE-500",
    name: "High-Pressure Hydraulic Hoses",
    category: "Pipes & Fittings",
    price: "850",
    priceType: "Fixed",
    unit: "Meter",
    moq: "50 Meters",
    stock: "800 In Stock",
    img: "https://images.unsplash.com/photo-1601598851547-4302969d0614?auto=format&fit=crop&w=400&q=80",
    badge: "RFQ Only",
    badgeColor: "bg-accent",
    desc: "Wire braided hydraulic hoses for heavy machinery.",
    hsn: "40092100",
    gst: "18%",
    attr: "Pressure: 5000 PSI",
  },
  {
    sku: "ACP-MTR-600",
    name: "Industrial Flow Meters (Digital)",
    category: "Valves & Fittings",
    price: "15,200",
    priceType: "Starting From",
    moq: "1 Piece",
    stock: "30 In Stock",
    unit: "Piece",
    img: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80",
    badge: "New Arrival",
    badgeColor: "bg-blue-600",
    desc: "Digital electromagnetic flow meters for precise fluid measurement.",
    hsn: "90282000",
    gst: "18%",
    attr: "Type: Electromagnetic\nDisplay: LCD",
  },
  {
    sku: "ACP-ACT-700",
    name: "Pneumatic Valve Actuators",
    category: "Valves & Fittings",
    price: "8,500",
    priceType: "Negotiable",
    moq: "5 Pieces",
    stock: "120 In Stock",
    unit: "Piece",
    img: "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=400&q=80",
    badge: "Top Seller",
    badgeColor: "bg-amber-500",
    desc: "Pneumatic actuators for automated valve control.",
    hsn: "84123900",
    gst: "18%",
    attr: "Torque: 50Nm\nAction: Double Acting",
  },
  {
    sku: "ACP-PUMP-110",
    name: "Vertical Multistage Pump",
    category: "Industrial Pumps",
    price: "24,000",
    priceType: "Fixed Price",
    moq: "1 Piece",
    stock: "25 In Stock",
    unit: "Piece",
    img: "https://images.unsplash.com/photo-1610419266164-32b07cc56fb8?auto=format&fit=crop&w=400&q=80",
    badge: "Direct Buy",
    badgeColor: "bg-emerald-500",
    desc: "Vertical multistage centrifugal pump for boiler feed and RO plants.",
    hsn: "84137090",
    gst: "18%",
    attr: "Power: 7.5 HP\nStages: 10",
  },
  {
    sku: "ACP-VALVE-350",
    name: "Cast Iron Gate Valve",
    category: "Valves & Fittings",
    price: "4,200",
    priceType: "Starting From",
    moq: "10 Pieces",
    stock: "300 In Stock",
    unit: "Piece",
    img: "https://images.unsplash.com/photo-1565439399-db0b299e5a1b?auto=format&fit=crop&w=400&q=80",
    badge: "Negotiable",
    badgeColor: "bg-blue-500",
    desc: "Flanged cast iron gate valves for water distribution.",
    hsn: "84818030",
    gst: "18%",
    attr: "Size: 100mm\nRating: PN16",
  },
];

interface ProductsProps {
  onProductPress: (product: any) => void;
}

const Products = ({ onProductPress }: ProductsProps) => {
  return (
    <View className="flex-col">
      <View className="bg-white rounded-xl p-3 shadow-sm border border-slate-200 mb-5 flex-col md:flex-row items-center justify-between gap-3">
        <View className="relative w-full md:w-[350px]">
          {/* <View className="absolute left-3 top-2.5 z-10">
            <FontAwesome6 name="magnifying-glass" size={12} color="#94a3b8" />
          </View> */}

          <View className=" flex-1 mt-1">
            <FormTextInput
              keyboardType="default"
              placeholder="Search 10 verified products..."
              maxLength={50}
              inputType="custom"
              // label={field.label}
              value={""}
              onChangeText={() => {}}
            />
          </View>
        </View>
        <View className="flex-row items-center gap-2 overflow-x-auto">
          <TouchableOpacity className="bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg flex-row items-center gap-2">
            <Text className="text-[10px] font-semibold text-slate-700">
              All Categories
            </Text>
            <FontAwesome6 name="chevron-down" size={8} color="#475569" />
          </TouchableOpacity>
          <TouchableOpacity className="bg-brand px-3 py-2 rounded-lg flex-row items-center gap-1.5 shadow-sm">
            <FontAwesome6 name="filter" size={10} color="white" />
            <Text className="text-white text-[10px] font-bold">Filters</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View className="flex-row flex-wrap  gap-5 justify-start mt-2">
        {products.map((p, idx) => (
          <TouchableOpacity
            key={idx}
            onPress={() => onProductPress(p)}
            className="bg-white rounded-xl border border-slate-200  overflow-hidden 
w-[48%] md:w-[31%] lg:w-[23.5%] shadow-sm  "
          >
            <View className="h-28 bg-slate-100 relative">
              <View
                className={`absolute top-1.5 left-1.5 ${p.badgeColor} px-1.5 py-0.5 rounded shadow-sm z-10`}
              >
                <Text className="text-white text-[7px] font-bold">
                  {p.badge}
                </Text>
              </View>
              <Image
                source={{ uri: p.img }}
                className="w-full h-full"
                resizeMode="cover"
              />
            </View>
            <View className="p-2.5 flex-col h-28 justify-between">
              <View>
                <Text
                  className="text-[7px] font-bold text-slate-400 uppercase tracking-widest mb-0.5"
                  numberOfLines={1}
                >
                  {p.sku}
                </Text>
                <Text
                  className="font-bold text-slate-800 leading-tight mb-1 text-[10px]"
                  numberOfLines={2}
                >
                  {p.name}
                </Text>
              </View>

              <View className="pt-1.5 border-t border-slate-50">
                <View className="flex-row justify-between items-end mb-1">
                  <View>
                    <Text className="text-[7px] text-slate-500 font-medium">
                      {p.priceType}
                    </Text>
                    <Text className="text-xs font-black text-slate-900">
                      ₹{p.price}{" "}
                      <Text className="text-[7px] text-slate-500 font-normal">
                        / {p.unit}
                      </Text>
                    </Text>
                  </View>
                </View>
                <TouchableOpacity className="w-full border border-slate-200 py-1 rounded items-center">
                  <Text className="text-slate-700 font-bold text-[9px]">
                    View & Quote
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      <View className="mt-8 items-center">
        <TouchableOpacity className="bg-white border border-slate-300 px-6 py-2 rounded-lg shadow-sm flex-row items-center gap-2">
          <Text className="text-slate-700 font-bold text-xs">
            Load More Catalog
          </Text>
          <FontAwesome6 name="spinner" size={10} color="#64748b" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Products;
