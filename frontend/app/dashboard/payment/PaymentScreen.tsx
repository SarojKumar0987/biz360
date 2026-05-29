import { fetchPaymentMethods } from "@/store/slices/paymentMethodsSlice";
import { useAppDispatch, useAppSelector } from "@/store/storeRoute";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  useWindowDimensions,
  View,
} from "react-native";

interface Props {
  visible: boolean;
  onClose: () => void;
  amount: any;
  payFinalAmountAndMethod: (amount: any, method: any) => void;
}

export default function PaymentModal({
  visible,
  onClose,
  amount,
  payFinalAmountAndMethod,
}: Props) {
  const dispatch = useAppDispatch();

  const { width, height } = useWindowDimensions();
  const isMobile = width < 700;
  const modalWidth = width < 600 ? "94%" : width < 900 ? "75%" : 700;
  const modalMaxHeight = height * 0.9;
  const [selected, setSelected] = useState<string | null>(null);
  const [showWebview, setShowWebview] = useState(false);
  const { paymentMethods, loading, error } = useAppSelector(
    (state) => state.paymentMethods,
  );

  useEffect(() => {
    dispatch(fetchPaymentMethods());
  }, []);

  const getIcon = (method: string) => {
    switch (method.toLowerCase()) {
      case "upi":
        return "qrcode";
      case "net banking":
        return "bank-outline";
      case "credit card":
        return "credit-card-outline";
      case "debit card":
        return "credit-card";
      default:
        return "wallet-outline";
    }
  };

  const selectedMethod = paymentMethods.find(
    (m) => m.payment_method_id === selected,
  );
  const baseAmount = Number(amount || 0);
  const charge = selectedMethod
    ? (baseAmount * Number(selectedMethod.charge_percentage)) / 100
    : 0;
  const finalAmount = baseAmount + charge;

  if (showWebview) {
    return (
      <Modal visible={visible}>
        <View style={{ flex: 1 }}>
          <View
            style={{
              backgroundColor: "#4f46e5",
              padding: 15,
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ color: "white", fontWeight: "600" }}>
              Complete Payment
            </Text>

            <Pressable
              onPress={() => {
                setShowWebview(false);
                onClose();
              }}
            >
              <Ionicons name="close" size={22} color="white" />
            </Pressable>
          </View>
        </View>
      </Modal>
    );
  }

  // ================= MAIN MODAL =================

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableWithoutFeedback onPress={onClose}>
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.4)",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <TouchableWithoutFeedback>
            <View
              style={{
                width: modalWidth,
                maxHeight: modalMaxHeight,
                backgroundColor: "white",
                borderRadius: 10,
                overflow: "hidden",
              }}
            >
              {/* HEADER */}

              <View
                style={{
                  backgroundColor: "#4f46e5",
                  padding: 15,
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ color: "white", fontWeight: "600" }}>
                  Payment
                </Text>

                <Pressable onPress={onClose}>
                  <Ionicons name="close" size={22} color="white" />
                </Pressable>
              </View>

              {/* BODY */}

              <ScrollView>
                <View
                  style={{
                    flexDirection: isMobile ? "column" : "row",
                    minHeight: 380,
                  }}
                >
                  {/* LEFT SIDE METHODS */}

                  <View
                    style={{
                      width: isMobile ? "100%" : "32%",
                      borderRightWidth: isMobile ? 0 : 1,
                      borderBottomWidth: isMobile ? 1 : 0,
                      borderColor: "#e5e7eb",
                    }}
                  >
                    <View style={{ padding: 16 }}>
                      {paymentMethods
                        .filter((item) => item.is_active)
                        .map((item) => {
                          const active = selected === item.payment_method_id;

                          return (
                            <TouchableOpacity
                              key={item.payment_method_id}
                              onPress={() =>
                                setSelected(item.payment_method_id)
                              }
                              style={{
                                padding: 12,
                                borderRadius: 8,
                                marginBottom: 10,
                                borderWidth: 1,
                                borderColor: active ? "#4f46e5" : "#e5e7eb",
                                backgroundColor: active ? "#eef2ff" : "white",
                              }}
                            >
                              <View
                                style={{
                                  flexDirection: "row",
                                  alignItems: "center",
                                }}
                              >
                                <MaterialCommunityIcons
                                  name={getIcon(item.method_name) as any}
                                  size={20}
                                  color={active ? "#4f46e5" : "#6b7280"}
                                />

                                <Text
                                  style={{
                                    marginLeft: 10,
                                    fontWeight: "500",
                                  }}
                                >
                                  {item.method_name}
                                </Text>
                              </View>

                              {Number(item.charge_percentage) > 0 && (
                                <Text
                                  style={{
                                    marginLeft: 30,
                                    fontSize: 12,
                                    color: "#6b7280",
                                  }}
                                >
                                  Charge {item.charge_percentage}%
                                </Text>
                              )}
                            </TouchableOpacity>
                          );
                        })}
                    </View>
                  </View>

                  {/* RIGHT SIDE */}

                  <View
                    style={{
                      width: isMobile ? "100%" : "68%",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <View
                      style={{
                        padding: 24,
                        width: "100%",
                        maxWidth: 520,
                      }}
                    >
                      {selectedMethod?.gateway_method === "card" && (
                        <>
                          <Text
                            style={{
                              fontWeight: "600",
                              marginBottom: 10,
                            }}
                          >
                            Enter Card Details
                          </Text>

                          <TextInput placeholder="Card Number" style={input} />

                          <View
                            style={{
                              flexDirection: "row",
                              justifyContent: "space-between",
                            }}
                          >
                            <TextInput
                              placeholder="MM/YY"
                              style={[input, { width: "48%" }]}
                            />

                            <TextInput
                              placeholder="CVV"
                              style={[input, { width: "48%" }]}
                            />
                          </View>

                          <TextInput
                            placeholder="Card Holder Name"
                            style={input}
                          />
                        </>
                      )}

                      {selectedMethod?.gateway_method === "upi" && (
                        <>
                          <Text
                            style={{
                              fontWeight: "600",
                              marginBottom: 10,
                            }}
                          >
                            Enter UPI ID
                          </Text>

                          <TextInput placeholder="example@upi" style={input} />
                        </>
                      )}

                      {selectedMethod?.gateway_method === "netbanking" && (
                        <Text
                          style={{
                            fontSize: 14,
                            color: "#6b7280",
                          }}
                        >
                          After clicking Pay you will be redirected to your bank
                          login page.
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
              </ScrollView>

              {/* FOOTER */}

              <View
                style={{
                  padding: 16,
                  borderTopWidth: 1,
                  borderColor: "#e5e7eb",
                }}
              >
                <Pressable
                  onPress={() =>
                    payFinalAmountAndMethod(
                      finalAmount.toFixed(2),
                      selectedMethod,
                    )
                  }
                  style={{
                    backgroundColor: "#4f46e5",
                    padding: 14,
                    borderRadius: 8,
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "white",
                      fontWeight: "600",
                    }}
                  >
                    Pay ₹{finalAmount.toFixed(2)}
                  </Text>
                </Pressable>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const input = {
  borderWidth: 1,
  borderColor: "#e5e7eb",
  borderRadius: 8,
  padding: 12,
  marginBottom: 10,
  backgroundColor: "#f9fafb",
};
