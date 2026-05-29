import { FontAwesome6 } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Image,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface ProductModalProps {
  product: any;
  isVisible: boolean;
  onClose: () => void;
}

const ProductModal = ({ product, isVisible, onClose }: ProductModalProps) => {
  if (!product) return null;

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-center items-center bg-black/60 px-4">
        <View className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh]">
          {/* Header */}
          <View className="flex-row justify-between items-center px-5 py-3 border-b border-slate-100">
            <View className="flex-row items-center gap-1.5">
              <FontAwesome6 name="box" size={14} color="#0C477C" />
              <Text className="font-black text-sm text-slate-900">
                Product Overview
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="w-7 h-7 rounded-full bg-slate-100 items-center justify-center"
            >
              <FontAwesome6 name="xmark" size={12} color="#64748b" />
            </TouchableOpacity>
          </View>

          <ScrollView className="p-5 md:p-6 bg-slate-50/50">
            <View className="flex-col lg:flex-row gap-6 lg:gap-8">
              {/* Left Column - Image */}
              <View className="lg:w-[48%]">
                <View className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm aspect-square relative">
                  <View className="absolute top-3 left-3 bg-emerald-500 px-2.5 py-1 rounded shadow-sm z-10">
                    <Text className="text-white text-[9px] font-black uppercase tracking-widest">
                      In Stock
                    </Text>
                  </View>
                  <Image
                    source={{ uri: product.img }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                </View>
              </View>

              {/* Right Column - Details */}
              <View className="lg:w-[48%] flex-col">
                <View className="mb-2 self-start bg-brand/10 px-2 py-0.5 rounded">
                  <Text className="text-[8px] font-bold text-brand uppercase tracking-widest">
                    {product.category}
                  </Text>
                </View>
                <Text className="text-2xl font-black text-slate-900 leading-tight mb-2">
                  {product.name}
                </Text>
                <Text className="text-slate-500 text-xs font-medium mb-4 leading-relaxed">
                  {product.desc}
                </Text>

                <LinearGradient
                  colors={["#0f172a", "#082f54"]}
                  className="rounded-2xl p-5 shadow-lg mb-4 relative overflow-hidden"
                >
                  <FontAwesome6
                    name="tags"
                    size={70}
                    color="rgba(255,255,255,0.05)"
                    className="absolute -right-4 -top-4"
                  />
                  <Text className="text-[9px] text-blue-300 font-bold uppercase tracking-widest mb-1.5">
                    {product.priceType}
                  </Text>
                  <View className="flex-row items-end gap-1.5 mb-2.5">
                    <Text className="text-base font-bold text-blue-200">₹</Text>
                    <Text className="text-3xl font-black text-white leading-none tracking-tight">
                      {product.price}
                    </Text>
                    <Text className="text-xs text-blue-300 font-medium pb-0.5">
                      / {product.unit}
                    </Text>
                  </View>
                  <View className="flex-row flex-wrap items-center gap-2 mt-3 border-t border-white/10 pt-3">
                    <View className="bg-white/10 px-2 py-1 rounded">
                      <Text className="text-white text-[9px] font-bold">
                        MOQ: {product.moq}
                      </Text>
                    </View>
                    <View className="bg-white/10 px-2 py-1 rounded flex-row items-center gap-1">
                      <FontAwesome6
                        name="building-columns"
                        size={8}
                        color="#93c5fd"
                      />
                      <Text className="text-white text-[9px] font-bold">
                        Tax: + GST {product.gst}
                      </Text>
                    </View>
                  </View>
                </LinearGradient>

                <View className="bg-white border border-slate-200 rounded-xl overflow-hidden mb-5 shadow-sm">
                  <View className="flex-row border-b border-slate-100">
                    <View className="w-1/3 px-4 py-2.5 bg-slate-50">
                      <Text className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                        SKU
                      </Text>
                    </View>
                    <View className="px-4 py-2.5">
                      <Text className="font-mono font-bold text-slate-800 text-[11px]">
                        {product.sku}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row border-b border-slate-100">
                    <View className="w-1/3 px-4 py-2.5 bg-slate-50">
                      <Text className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                        HSN Code
                      </Text>
                    </View>
                    <View className="px-4 py-2.5">
                      <Text className="font-mono font-bold text-slate-800 text-[11px]">
                        {product.hsn}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row border-b border-slate-100">
                    <View className="w-1/3 px-4 py-2.5 bg-slate-50">
                      <Text className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                        Stock
                      </Text>
                    </View>
                    <View className="px-4 py-2.5 bg-emerald-50/50 flex-1">
                      <Text className="font-bold text-emerald-600 text-[11px]">
                        {product.stock}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row">
                    <View className="w-1/3 px-4 py-2.5 bg-slate-50">
                      <Text className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                        Attributes
                      </Text>
                    </View>
                    <View className="px-4 py-2.5 flex-1">
                      <Text className="text-[11px] text-slate-700 font-medium leading-relaxed">
                        {product.attr}
                      </Text>
                    </View>
                  </View>
                </View>

                <View className="flex-row gap-3 mt-auto mb-6">
                  <TouchableOpacity className="flex-1 bg-[#25D366] py-3 rounded-lg flex-row items-center justify-center gap-1.5 shadow-sm">
                    <FontAwesome6 name="whatsapp" size={14} color="white" />
                    <Text className="text-white font-bold text-xs">
                      WhatsApp Seller
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity className="flex-1 bg-accent py-3 rounded-lg flex-row items-center justify-center gap-1.5 shadow-sm">
                    <FontAwesome6 name="file-invoice" size={14} color="white" />
                    <Text className="text-white font-bold text-xs">
                      Request Quote
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default ProductModal;
