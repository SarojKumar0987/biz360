import { AntDesign, Feather, MaterialIcons } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import CreateAccountContainer from "./CreateAccountContainer";

interface CreateAccountStepsProps {
  nextSteps: () => void;
  onBack?: () => void;
}

const steps = [
  {
    title: "Enable GST API Access",
    desc: "Visit GST Settings to enable GST API access",
    icon: <Feather name="unlock" size={22} color="#2563eb" />,
  },
  {
    title: "Enter Mobile Number",
    desc: "Mobile number linked to your GSTN account",
    icon: <Feather name="phone" size={22} color="#2563eb" />,
  },
  {
    title: "Enter GST Username & GSTIN",
    desc: "The GSTIN info will be verified via OTP",
    icon: <AntDesign name="profile" size={22} color="#2563eb" />,
  },
];

const CreateAccountSteps: React.FC<CreateAccountStepsProps> = ({
  nextSteps,
  onBack,
}) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  return (
    <CreateAccountContainer
      title="Create Account"
      subtitle="Register with us by sharing mobile number and GST details"
      onBack={onBack}
    >
      {/* Steps Card */}
      <View
        style={{
          width: isMobile ? 320 : 420,
          backgroundColor: "#fff",
          borderRadius: 16,
          paddingVertical: 24,
          paddingHorizontal: 20,
          shadowColor: "#000",
          shadowOpacity: 0.08,
          shadowRadius: 6,
          borderWidth: 1,
          borderColor: "#e5e7eb",
          marginBottom: 50,
        }}
      >
        {steps.map((item, index) => (
          <View
            key={index}
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              marginBottom: index === steps.length - 1 ? 0 : 20,
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 8,
                backgroundColor: "#eef2ff",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {item.icon}
            </View>
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "600",
                  color: "#111827",
                }}
              >
                {item.title}
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: "#6b7280",
                  marginTop: 3,
                  lineHeight: 18,
                }}
              >
                {item.desc}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* Bottom Button */}
      <TouchableOpacity
        onPress={nextSteps}
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: "#2563eb",
          justifyContent: "center",
          alignItems: "center",
          shadowColor: "#000",
          shadowOpacity: 0.2,
          shadowRadius: 6,
          marginBottom: Platform.OS === "web" ? 20 : 40,
        }}
      >
        <MaterialIcons name="arrow-forward" size={28} color="#fff" />
      </TouchableOpacity>
    </CreateAccountContainer>
  );
};

export default CreateAccountSteps;
