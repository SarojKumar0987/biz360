import ScreenLoader from "@/components/custom/ScreenLoader";
import { getNotifications } from "@/store/slices/notificationsListSlice";
import { useAppDispatch, useAppSelector } from "@/store/storeRoute";
import { getbusinessId } from "@/utility/siteConfig";
import React, { useEffect } from "react";
import { FlatList, View } from "react-native";
import InvoiceHeader from "../add-item-invoice/components/createInvoiceComponents/InvoiceHeader";
import { NotificationItem } from "./components/NotificationItem";

const NotificationsScreen = () => {
  //   const [allNotifications, setAllNotifications] = useState([]);
  const dispatch = useAppDispatch();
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

  //   const markAsRead = (id: number) => {
  //     setAllNotifications((prev) =>
  //       prev.map((n) =>
  //         n.notification_id === id
  //           ? {
  //               ...n,
  //               is_read: true,
  //               read_at: new Date().toISOString(),
  //             }
  //           : n,
  //       ),
  //     );
  //   };

  return (
    <View className=" flex-1">
      <InvoiceHeader
        title="Notification"
        subTitle="Dashboard / Notifications"
      />

      <ScreenLoader visible={loading} text="Please wait..." />
      <FlatList
        className="mt-4"
        data={notifications}
        contentContainerStyle={{
          //   paddingVertical: 10,
          backgroundColor: "#F9FAFB",
        }}
        keyExtractor={(item) => item.notification_id.toString()}
        renderItem={({ item }) => (
          <NotificationItem item={item} onPress={() => {}} />
        )}
      />
    </View>
  );
};

export default NotificationsScreen;
