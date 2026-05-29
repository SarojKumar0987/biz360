import React, { useRef, useState } from "react";
import {
    Animated,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

type Props = {
  profile: any;
};

export default function GSTInfoCard({ profile }: Props) {
  const [open, setOpen] = useState(false);

  const heightAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const toggleGST = () => {
    Animated.parallel([
      Animated.timing(heightAnim, {
        toValue: open ? 0 : 80,
        duration: 250,
        useNativeDriver: false,
      }),
      Animated.timing(opacityAnim, {
        toValue: open ? 0 : 1,
        duration: 250,
        useNativeDriver: false,
      }),
    ]).start(() => setOpen(!open));
  };

  const isVerified = profile?.verified === true;

  return (
    <View style={styles.container}>
      {/* Header */}
      <TouchableOpacity onPress={toggleGST}>
        <Text style={styles.gstText}>GST: {profile?.gstin || "N/A"}</Text>
      </TouchableOpacity>

      {/* Dropdown */}
      <Animated.View
        style={[styles.dropdown, { height: heightAnim, opacity: opacityAnim }]}
      >
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: isVerified ? "#22c55e" : "#ef4444" },
            ]}
          />
          <Text
            style={[
              styles.statusText,
              { color: isVerified ? "#16a34a" : "#dc2626" },
            ]}
          >
            {isVerified ? "Verified Profile" : "Unverified Profile"}
          </Text>
        </View>

        <Text style={styles.subInfo}>In-principal Limit : NA</Text>
        <Text style={styles.subInfo}>
          B2B ID : {profile?.b2b_id || "Not On-Boarded"}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 15,
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
  },
  gstText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },
  dropdown: {
    overflow: "hidden",
    marginTop: 8,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
  },
  subInfo: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 2,
  },
});
