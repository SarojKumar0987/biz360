import { useAppAlert } from "@/app/context/AlertContext";
import { handleSignOut } from "@/utility/commonMethod";
import { useRouter } from "expo-router";
import { Info, LogOut, User } from "lucide-react-native";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ProfileDropdownProps {
  profile: {
    name: string;
    email: string;
    user_role: string;
    designation: string;
    user_name: string;
    status: string;
  };
  onClose?: () => void;
  loginSource?: string;
}

const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  profile,
  loginSource,
  onClose,
}) => {
  const { showAlert } = useAppAlert();
  const router = useRouter();

  const handleClickSignOut = async () => {
    showAlert({
      type: "warning",
      message: "Are you sure you want to sign out?",
      onConfirm: async () => {
        await handleSignOut();
      },
    });
  };

  return (
    <View className="absolute top-11 right-0 w-72 bg-white rounded-2xl border border-gray-200 shadow-lg p-2">
      {/* User Info */}
      <View className="px-4 pb-2">
        <Text className="text-[15px] font-semibold text-gray-900">
          {profile?.name ?? "Profile Name"}
        </Text>
        <Text className="text-[13px] text-gray-500">
          {profile?.email ?? "Email Address"}
        </Text>
        <Text className="text-[12px] text-gray-400 mt-0.5">
          {loginSource === "user_login"
            ? profile?.status === "active"
              ? "Active"
              : "Inactive"
            : (profile?.user_role ?? "User Role")}
        </Text>
      </View>

      {/* Divider */}
      <View className="h-[1px] bg-gray-100 my-2" />

      {/* Menu Items */}
      <TouchableOpacity
        className="flex-row items-center px-4 py-2 rounded-xl active:bg-gray-100"
        onPress={() => {
          router.replace("/dashboard/profile");
          onClose && onClose();
        }}
      >
        <User size={18} color="#111" />
        <Text className="text-[14px] text-gray-900 ml-2">Profile</Text>
      </TouchableOpacity>

      <TouchableOpacity
        className="flex-row items-center px-4 py-2 rounded-xl active:bg-gray-100"
        onPress={onClose}
      >
        <Info size={18} color="#111" />
        <Text className="text-[14px] text-gray-900 ml-2">Support</Text>
      </TouchableOpacity>

      {/* Divider */}
      <View className="h-[1px] bg-gray-100 my-2" />

      <TouchableOpacity
        className="flex-row items-center px-4 py-2 rounded-xl active:bg-gray-100"
        onPress={handleClickSignOut}
      >
        <LogOut size={18} color="#111" />
        <Text className="text-[14px] text-gray-900 ml-2">Sign out</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ProfileDropdown;
