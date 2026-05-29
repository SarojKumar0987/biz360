import { useAppAlert } from "@/app/context/AlertContext";
import { RootState } from "@/store";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { getBusinessDataByBusinessId } from "@/store/slices/getBusinessDataByBusinessIdSlice";
import siteConfig, {
  getbusinessId,
  getLoginSource,
} from "@/utility/siteConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import {
  BarChart2,
  Bell,
  CreditCard,
  FileText,
  FolderCog,
  Headphones,
  Home,
  Settings,
  ShoppingBag,
  User,
  UserCog,
} from "lucide-react-native";
import React, { useEffect } from "react";
import {
  Animated,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useSidebar } from "../../app/context/SidebarContext";
import BizhubLogo from "../../assets/images/bizhub-india-logo.png";
import SidebarItem from "../SidebarItems";
import GSTInfoCard from "../custom/GSTInfoCard";

const SCREEN_WIDTH = Dimensions.get("window").width;
const isMobile = SCREEN_WIDTH < 768;
const isTablet = SCREEN_WIDTH < 1024;

export default function Sidebar() {
  const dispatch = useDispatch<any>();
  const { slideAnim, toggleSidebar } = useSidebar();
  const [activeMenu, setActiveMenu] = React.useState<string | null>(null);
  const [loginSource, setLoginSource] = React.useState<string | null>(null);
  const { showAlert } = useAppAlert();
  const [isAnchor, setIsAnchor] = React.useState(false);
  const { profile } = useSelector(
    (state: RootState) => state.businessDataByBusinessId,
  );

  useEffect(() => {
    const fetchBusinessData = async () => {
      const businessId = await getbusinessId();
      if (businessId) {
        dispatch(getBusinessDataByBusinessId(businessId));
        getAncherProgramStatus(businessId);
      }
    };
    fetchBusinessData();
  }, [dispatch]);

  useEffect(() => {
    const loginSrc = async () => {
      const loginSource = await getLoginSource();
      setLoginSource(loginSource);
    };

    loginSrc();
  }, []);

  const isAdmin = loginSource === "admin_login";
  const getAncherProgramStatus = async (businessId: string) => {
    try {
      let endpoint = `${siteConfig.IS_ANCHOR_PROGRAM}/${businessId}`;
      let res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: endpoint,
        }),
      );

      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          let anchorStatus = res.payload?.data?.is_anchor;
          await AsyncStorage.setItem(
            "anchorData",
            JSON.stringify(res.payload?.data || {}),
          );
          setIsAnchor(anchorStatus);
        } else {
          showAlert({
            type: "error",
            message:
              res.payload?.message || "Something went wrong. Please try again.",
          });
        }
      } else {
        showAlert({
          type: "error",
          message:
            res.payload?.message || "Something went wrong. Please try again.",
        });
      }
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong. Please try again.",
      });
    } finally {
      // setIsLoading(false);
    }
  };

  if (!loginSource) return null;

  const menuConfig = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <Home color="#1f2937" size={20} />,
      path: "/dashboard",
      isMatch: (p: string) => p === "/dashboard",
    },

    {
      id: "profile",
      label: "Profile",
      icon: <User color="#1f2937" size={20} />,
      path: "/dashboard/profile",
      isMatch: (p: string) => p.startsWith("/dashboard/profile"),
    },

    /* ---------------- PROGRAM ---------------- */
    isAdmin || isAnchor
      ? {
          id: "program_management",
          label: "Program Management",
          icon: <User color="#1f2937" size={20} />,
          subItems: [
            { label: "Programs", path: "/dashboard/program-list" },
            { label: "Programs Child", path: "/dashboard/program-child" },
            { label: "Program Members", path: "/dashboard/program-membership" },
            { label: "Invite Members", path: "/dashboard/invite-list" },
            ...(isAnchor
              ? [{ label: "Join Programs", path: "/dashboard/join-programs" }]
              : []),
          ],
          isMatch: (p: string) =>
            p.startsWith("/dashboard/createProgram") ||
            p.startsWith("/dashboard/program-list") ||
            p.startsWith("/dashboard/program-member") ||
            p.startsWith("/dashboard/join-programs"),
        }
      : {
          id: "program_management",
          label: "Program Management",
          icon: <User color="#1f2937" size={20} />,
          subItems: [
            { label: "Programs", path: "/dashboard/program-list" },
            // { label: "Programs Child", path: "/dashboard/program-child" },
            // { label: "Program Members", path: "/dashboard/program-members" },
            { label: "Join Programs", path: "/dashboard/join-programs" },
          ],
          isMatch: (p: string) =>
            p.startsWith("/dashboard/program-list") ||
            p.startsWith("/dashboard/join-programs") ||
            p.startsWith("/dashboard/program-member"),
        },

    // {
    //     id: "program",
    //     label: "Program",
    //     icon: <ShoppingBag size={20} color="#1f2937" />,
    //     path: "/dashboard/program-list",
    //     isMatch: (p: string) => p.startsWith("/dashboard/program-list"),
    //   },

    /* ---------------- ADMIN MANAGEMENT ---------------- */
    isAdmin && {
      id: "admin_management",
      label: "Admin Management",
      icon: <UserCog color="#1f2937" size={20} />,
      subItems: [
        { label: "Admin List", path: "/dashboard/adminList" },
        { label: "Create Admin", path: "/dashboard/createAdmin" },
      ],
      isMatch: (p: string) =>
        p.startsWith("/dashboard/adminList") ||
        p.startsWith("/dashboard/createAdmin"),
    },

    isAdmin && {
      id: "master_management",
      label: "Master Management",
      icon: <FolderCog color="#1f2937" size={20} />,
      subItems: [
        { label: "Industries", path: "/dashboard/industries" },
        { label: "Product Category", path: "/dashboard/product-category" },
        {
          label: "Product Subcategory",
          path: "/dashboard/product-subcategory",
        },
        { label: "Product Catalog", path: "/dashboard/product-catalog" },
      ],
      isMatch: (p: string) =>
        p.startsWith("/dashboard/industries") ||
        p.startsWith("/dashboard/product-category") ||
        p.startsWith("/dashboard/product-subcategory") ||
        p.startsWith("/dashboard/product-catalog"),
    },

    {
      id: "product_catalog",
      label: "Product Catalog",
      icon: <User color="#1f2937" size={20} />,
      subItems: [{ label: "Products", path: "/dashboard/products" }],
    },

    /* ---------------- MARKETPLACE ---------------- */
    {
      id: "marketplace",
      label: "Marketplace",
      icon: <ShoppingBag size={20} color="#1f2937" />,
      path: "/dashboard/market-place",
      isMatch: (p: string) =>
        p.startsWith("/dashboard/market-place") ||
        p.startsWith("/dashboard/explore-marketplace") ||
        p.startsWith("/dashboard/quotation") ||
        p.startsWith("/dashboard/purchase-order"),
    },

    {
      id: "counter_party",
      label: "Counter Party",
      icon: <User color="#1f2937" size={20} />,
      subItems: [{ label: "Customer", path: "/dashboard/customer-list" }],
    },

    /* ---------------- ORDERS ---------------- */
    {
      id: "orders",
      label: "Orders",
      icon: <FileText size={20} color="#1f2937" />,
      path: "/dashboard/orders",
      isMatch: (p: string) =>
        p.startsWith("/dashboard/orders") ||
        p.startsWith("/dashboard/order-details"),
    },

    /* ---------------- INVOICE & ACCOUNTS ---------------- */
    {
      id: "invoice",
      label: "Invoice & Accounts",
      icon: <FileText size={20} color="#1f2937" />,
      path: "/dashboard/invoice-accounts",
      isMatch: (p: string) =>
        p.startsWith("/dashboard/invoice-accounts") ||
        p.startsWith("/dashboard/sales-invoices") ||
        p.startsWith("/dashboard/purchase-invoices") ||
        p.startsWith("/dashboard/credit-debit-notes") ||
        p.startsWith("/dashboard/e-invoice-eway-bill") ||
        p.startsWith("/dashboard/receipts-payments") ||
        p.startsWith("/dashboard/ledgers") ||
        p.startsWith("/dashboard/bank-cash") ||
        p.startsWith("/dashboard/gst-summary") ||
        p.startsWith("/dashboard/reports"),
    },

    /* ---------------- FINANCING ---------------- */
    {
      id: "financing",
      label: "Financing Options",
      icon: <CreditCard size={20} color="#1f2937" />,
      path: "/dashboard/financing",
      isMatch: (p: string) => p.startsWith("/dashboard/financing"),
    },

    /* ---------------- REPORTS ---------------- */
    {
      id: "reports",
      label: "Reports & Insight",
      icon: <BarChart2 size={20} color="#1f2937" />,
      path: "/dashboard/reports",
      isMatch: (p: string) => p.startsWith("/dashboard/reports"),
    },

    /* ---------------- NOTIFICATIONS ---------------- */
    {
      id: "notifications",
      label: "Notifications",
      icon: <Bell size={20} color="#1f2937" />,
      path: "/dashboard/notifications",
      isMatch: (p: string) => p.startsWith("/dashboard/notifications"),
    },

    /* ---------------- SUPPORT ---------------- */
    {
      id: "support",
      label: "Support",
      icon: <Headphones size={20} color="#1f2937" />,
      path: "/dashboard/support",
      isMatch: (p: string) => p.startsWith("/dashboard/support"),
    },

    /* ---------------- SETTINGS ---------------- */
    {
      id: "setting",
      label: "Setting",
      icon: <Settings color="#1f2937" size={20} />,
      path: "/dashboard/setting",
      isMatch: (p: string) =>
        p.startsWith("/dashboard/setting") ||
        p.startsWith("/dashboard/business-consent") ||
        p.startsWith("/dashboard/invoice-preference"),
    },
  ].filter(Boolean);

  return (
    <Animated.View
      style={[
        styles.sidebar,
        {
          transform: [{ translateX: slideAnim }],
          width: isMobile
            ? SCREEN_WIDTH * 0.7
            : isTablet && !slideAnim
              ? SCREEN_WIDTH * 0
              : 300,
        },
      ]}
    >
      {!isMobile && (
        <TouchableOpacity
          style={styles.logoWrapper}
          onPress={() => router.replace("/")}
        >
          <Image source={BizhubLogo} style={styles.logo} resizeMode="contain" />
        </TouchableOpacity>
      )}

      {/* MENU SECTION */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.menuContainer}
      >
        {loginSource === "user_login" && <GSTInfoCard profile={profile} />}

        {menuConfig.map((item: any) => (
          <SidebarItem
            key={item.id}
            id={item.id}
            label={item.label}
            icon={item.icon}
            path={item.path}
            subItems={item.subItems}
            activeMenu={activeMenu}
            setActiveMenu={setActiveMenu}
            isMatch={item.isMatch}
          />
        ))}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    position: "absolute",
    top: isMobile ? 60 : isTablet ? 60 : 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#ffffff",
    zIndex: 50,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 5,
  },

  logoWrapper: {
    width: "100%",
    paddingHorizontal: 15,
    paddingVertical: 10,
    height: 60,
    justifyContent: "center",
    alignItems: "baseline",
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
  },

  closeIcon: {
    position: "absolute",
    left: 15,
    top: 20,
    zIndex: 20,
  },

  logo: {
    width: 140,
    height: 45,
  },

  menuContainer: {
    paddingVertical: 15,
  },
  gstBox: {
    padding: 15,
    borderBottomWidth: 1,
    borderColor: "#e5e7eb",
  },

  gstText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
  },

  gstDropdown: {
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
    backgroundColor: "#22c55e",
    marginRight: 6,
  },

  statusText: {
    fontSize: 12,
    color: "#16a34a",
    fontWeight: "500",
  },

  subInfo: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: 2,
  },
});
