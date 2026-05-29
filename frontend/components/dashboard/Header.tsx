import { getAdminProfile } from "@/store/slices/admin/adminProfileSlice";
import { getBusinessDataByBusinessId } from "@/store/slices/getBusinessDataByBusinessIdSlice";
import { getUserProfile } from "@/store/slices/getPrimaryUserProfileSlice";
import {
  getAdminId,
  getBusiness,
  getLoginSource,
  getuserId,
} from "@/utility/siteConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { unwrapResult } from "@reduxjs/toolkit";
import { router } from "expo-router";
import { Bell, ChevronDown, Menu, UserCircle } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useSidebar } from "../../app/context/SidebarContext";
import FormField from "../formsComponents/FormFieldInputs";
import NotificationDropdown from "./NotificationDropdown";
import ProfileDropdown from "./ProfileDropdown";

export default function Header() {
  const dispatch = useDispatch<any>();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [hasNew, setHasNew] = useState(true);
  const [loginSource, setLoginSource] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedBusiness, setSelectedBusiness] = useState<string | null>(null);
  const { toggleSidebar } = useSidebar();

  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { data } = useSelector((state: any) => state.adminProfile);
  const { profileData } = useSelector((state: any) => state.primaryUserProfile);

  const closeAll = (isClickNotification?: boolean) => {
    if (isClickNotification) {
      router.replace("/dashboard/notifications");
    }

    setDropdownOpen(false);
    setNotifyOpen(false);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      const ADMIN_ID = await getAdminId();
      const USER_ID = await getuserId();
      const loginSource = await getLoginSource();
      if (ADMIN_ID) dispatch(getAdminProfile(ADMIN_ID));
      if (USER_ID) dispatch(getUserProfile(USER_ID as any));
      if (loginSource) setLoginSource(loginSource);
    };
    fetchProfile();
  }, [dispatch]);

  useEffect(() => {
    if (loginSource === "user_login" && profileData) {
      setProfile(profileData?.user);
    } else {
      if (data) {
        setProfile(data);
      }
    }
  }, [data, loginSource, profileData]);

  useEffect(() => {
    const loadSelectedBusiness = async () => {
      const savedBusiness = await AsyncStorage.getItem("businessId");
      if (savedBusiness) {
        setSelectedBusiness(savedBusiness);
      }
    };

    loadSelectedBusiness();
  }, []);

  // fetch businesses for dropdown
  useEffect(() => {
    const fetchBusinesses = async () => {
      const businessData = await getBusiness();
      if (businessData) {
        setBusinesses(JSON.parse(businessData));
      }
    };
    fetchBusinesses();
  }, []);

  // temporary solution to handle business change from dropdown until we have proper multi business support
  const handleSelectBusiness = async (value: string) => {
    try {
      if (!value) return;

      // Save businessId
      await AsyncStorage.setItem("businessId", value);

      // Fetch business data
      const businessData = await dispatch(getBusinessDataByBusinessId(value));
      const businessDataUnwrapped = unwrapResult(businessData);

      // Save profile data
      await AsyncStorage.setItem(
        "businessProfileData",
        JSON.stringify(businessDataUnwrapped?.data?.profile || {}),
      );

      // Redirect
      router.replace("/dashboard");

      // Reload (if required)
      window.location.reload();
    } catch (error) {
      console.error("Error selecting business:", error);
    }
  };

  return (
    <View style={styles.header}>
      {/* Left */}
      <TouchableOpacity onPress={toggleSidebar}>
        <Menu size={24} color="#111" />
      </TouchableOpacity>

      {/* <GlobalSearchField value={searchText} onChange={setSearchText} /> */}

      {/* Right */}
      <View style={styles.rightSection}>
        {loginSource === "user_login" && (
          <View style={{ minWidth: isMobile ? 100 : 200 }}>
            <FormField
              type="select"
              options={businesses.map((biz: any) => ({
                label: biz.business_name,
                value: biz.business_id,
              }))}
              placeholder="Select Business"
              value={selectedBusiness as any}
              onValueChange={handleSelectBusiness}
            />
          </View>
        )}
        {/* <TouchableOpacity>
          <Moon size={20} color="#333" />
        </TouchableOpacity> */}
        <View className="relative">
          <TouchableOpacity
            onPress={() => {
              setNotifyOpen(!notifyOpen);
              setDropdownOpen(false);
              setHasNew(false);
            }}
            className="relative p-2 rounded-full hover:bg-gray-100"
          >
            <Bell size={22} color="#333" />
            {hasNew && (
              <View className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full" />
            )}
          </TouchableOpacity>

          {notifyOpen && (
            <>
              <TouchableOpacity
                activeOpacity={1}
                onPress={() => closeAll(false)}
                className="absolute top-0 left-0 w-screen h-screen bg-transparent z-40"
              />
              <NotificationDropdown onClose={closeAll} />
            </>
          )}
        </View>

        {/* Dropdown */}
        <View style={{ position: "relative" }}>
          <TouchableOpacity
            onPress={() => {
              setDropdownOpen(!dropdownOpen);
              setNotifyOpen(false);
            }}
            style={styles.profileButton}
          >
            <UserCircle size={26} color="#2563eb" />
            <Text style={styles.username}>
              {profile?.name ?? "Profile Name"}
            </Text>
            <ChevronDown size={16} color="#333" />
          </TouchableOpacity>

          {dropdownOpen && (
            <>
              {/* Transparent overlay to detect outside click */}
              <TouchableOpacity
                activeOpacity={1}
                onPress={() => setDropdownOpen(false)}
                className="absolute top-0 left-0 w-screen h-screen bg-transparent z-40"
              />
              <ProfileDropdown
                profile={profile}
                loginSource={loginSource ?? undefined}
                onClose={() => setDropdownOpen(false)}
              />
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: "white",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
    zIndex: 100,
    elevation: 0,
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  profileButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  username: {
    color: "#111",
    fontWeight: "500",
  },
  dropdown: {
    position: "absolute",
    top: 35,
    right: 0,
    width: 150,
    backgroundColor: "white",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 3,
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  dropdownText: {
    color: "#333",
  },
});
