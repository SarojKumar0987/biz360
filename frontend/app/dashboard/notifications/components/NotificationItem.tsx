import { formatNotificationTime } from "@/utility/commonMethod";
import { Text, TouchableOpacity, View } from "react-native";

interface Props {
  item: any;
  onPress?: () => void;
}

export const NotificationItem = ({ item, onPress }: Props) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        marginVertical: 6,
        padding: 14,
        borderRadius: 10,
        backgroundColor: item.is_read ? "#ffffff" : "#EEF5FF",
        borderWidth: item.is_read ? 1 : 0,
        borderColor: "#E5E7EB",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={{
            fontSize: 14,
            fontWeight: "700",
            color: "#111827",
            maxWidth: "60%",
          }}
        >
          {item.title}
        </Text>

        <Text
          style={{
            fontSize: 12,
            color: "#6B7280",
            marginLeft: 8,
          }}
        >
          {formatNotificationTime(item.triggered_at)}
        </Text>
      </View>

      <Text
        numberOfLines={2}
        ellipsizeMode="tail"
        style={{
          marginTop: 4,
          fontSize: 12,
          color: "#4B5563",
        }}
      >
        {item.description}
      </Text>
    </TouchableOpacity>
  );
};
