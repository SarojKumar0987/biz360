import { getNotifications } from "@/store/slices/notificationsListSlice";
import { useAppDispatch, useAppSelector } from "@/store/storeRoute";
import { getbusinessId } from "@/utility/siteConfig";
import { X } from "lucide-react-native";
import moment from "moment";
import React, { useEffect } from "react";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

const NotificationDropdown = ({ onClose }: any) => {
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();

  const { notifications = [], loading } = useAppSelector(
    (state: any) => state.notificationsList || {},
  );

  useEffect(() => {
    const fetch = async () => {
      const id = await getbusinessId();
      if (id) dispatch(getNotifications(id));
    };
    fetch();
  }, []);

  const dropdownWidth =
    width < 480
      ? width - 20 // mobile full width
      : width < 768
        ? 300 // tablet
        : 320; // desktop

  const rightPosition = width < 480 ? 10 : -20;
  const unreadNotifications = notifications.filter((n: any) => !n.is_read);

  return (
    <View
      style={{
        position: "absolute",
        top: 46,
        right: rightPosition,
        width: dropdownWidth,
        backgroundColor: "white",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#e5e7eb",
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 10,
        zIndex: 999,
      }}
    >
      {/* Header */}
      <View className="flex-row justify-between items-center px-5 py-4 border-b border-gray-200">
        <Text className="text-lg font-semibold text-gray-900">
          Notifications
        </Text>

        <TouchableOpacity onPress={() => onClose(false)}>
          <X size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {/* Body */}
      <ScrollView
        style={{
          maxHeight: width < 480 ? 400 : 320,
        }}
        showsVerticalScrollIndicator
      >
        {loading ? (
          <Text className="text-center py-6 text-gray-500">Loading...</Text>
        ) : unreadNotifications.length === 0 ? (
          <Text className="text-center py-6 text-gray-500">
            No notifications
          </Text>
        ) : (
          unreadNotifications.map((item: any) => (
            <TouchableOpacity
              key={item.notification_id}
              className={`px-5 py-4 border-b border-gray-100 ${
                !item.is_read ? "bg-blue-50" : "bg-white"
              }`}
            >
              <Text className="text-[15px] font-semibold text-gray-900">
                {item.title}
              </Text>

              <Text className="text-sm text-gray-600 mt-1">
                {item.description}
              </Text>

              <Text className="text-xs text-gray-400 mt-2">
                {moment(item.triggered_at).fromNow()}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Footer */}
      <TouchableOpacity
        className="py-4 border-t border-gray-200 items-center"
        onPress={() => onClose(true)}
      >
        <Text className="font-semibold text-gray-800">
          View All Notifications
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default NotificationDropdown;
