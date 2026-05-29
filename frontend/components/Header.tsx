import { useAppAlert } from "@/app/context/AlertContext";
import logo from "@/assets/images/bizhub-india-logo.png";
import { handleSignOut, loadSessionData } from "@/utility/commonMethod";
import { getLocalizedRoute } from "@/utility/siteConfig";
import { Entypo } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Image,
  Pressable,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

const Header = () => {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { showAlert } = useAppAlert();

  const isMobile = width < 768;
  const isTablet = width < 1024;

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const closeTimeout = useRef<NodeJS.Timeout | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<string | null>(null);
  const [sessionUserId, setUserId] = useState<string | null>(null);
  const [sessionBusinessId, setBusinessId] = useState<string | null>(null);

  const goTo = async (path: string) => {
    const localizedPath: any = await getLocalizedRoute(path);
    router.replace(localizedPath);
  };

  React.useEffect(() => {
    const initialize = async () => {
      const { userId, isAuthenticated, businessId } = await loadSessionData();

      setIsAuthenticated(isAuthenticated);
      setUserId(userId);

      if (businessId) {
        setBusinessId(businessId);
      }
    };

    initialize();
  }, []);

  const handleClickSignOut = async () => {
    if (isAuthenticated === "true" && sessionUserId) {
      showAlert({
        type: "warning",
        message: "Are you sure you want to sign out?",
        onConfirm: async () => {
          await handleSignOut();
        },
      });
    } else {
      router.replace("/login");
    }
    setMenuOpen(false);
  };

  const handleClickGetStarted = () => {
    if (isAuthenticated === "true" && sessionUserId && sessionBusinessId) {
      router.replace("/dashboard");
      return;
    } else if (isAuthenticated === "true" && sessionUserId) {
      router.replace("/signup");
      return;
    } else {
      router.replace("/login");
    }
    setMenuOpen(false);
  };

  const menuItems = [
    { name: "Home", route: "/" },

    {
      name: "Marketplace",
      route: "/marketplace",
      dropdown: [
        { name: "Browse Catalog", route: "/marketplace/catalog" },
        { name: "Digital Storefront", route: "/marketplace/storefront" },
        { name: "RFQ & Bids", route: "/marketplace/rfq" },
        { name: "Verified Suppliers", route: "/marketplace/suppliers" },
      ],
    },

    {
      name: "Programs",
      route: "/programs",
      dropdown: [
        { name: "Marketplace Programs", route: "/programs?type=MARKETPLACE" },
        { name: "Financing Programs", route: "/programs?type=FINANCING" },
        { name: "Promotions & Offers", route: "/programs?type=PROMOTION" },
        { name: "Supply Chain Networks", route: "/programs?type=SUPPLY_CHAIN" },
        {
          name: "Custom Private Networks",
          route: "/programs?type=CUSTOM_NETWORK",
        },
      ],
    },

    {
      name: "Features",
      route: "/features",
      dropdown: [
        { name: "Multi-Business Control", route: "/features/multi-business" },
        { name: "Smart Invoicing", route: "/features/invoicing" },
        { name: "Bharat Connect", route: "/features/bharat-connect" },
        { name: "BizTrust Engine", route: "/features/biztrust" },
      ],
    },

    {
      name: "Insights",
      route: "/insights",
      dropdown: [
        { name: "Use Cases", route: "/insights/use-cases" },
        { name: "Blog", route: "/insights/blog" },
        { name: "Success Stories", route: "/insights/success-stories" },
        { name: "Industry Reports", route: "/insights/reports" },
        { name: "Help Centre", route: "/insights/help" },
      ],
    },

    { name: "About", route: "/about" },
  ];

  const handleMouseEnter = (name: string) => {
    if (closeTimeout.current) {
      clearTimeout(closeTimeout.current);
    }

    setActiveDropdown(name);
  };

  const handleMouseLeave = () => {
    closeTimeout.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  };

  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        height: 82,
        backgroundColor: "rgba(255,255,255,0.96)",
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
        justifyContent: "center",
        paddingHorizontal: isTablet ? 20 : 55,

        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 6,
      }}
    >
      {/* HEADER ROW */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* LOGO */}
        <TouchableOpacity onPress={() => router.replace("/")}>
          <Image
            source={logo}
            resizeMode="contain"
            style={{
              width: isTablet ? 120 : 140,
              height: isTablet ? 36 : 42,
            }}
          />
        </TouchableOpacity>

        {/* DESKTOP NAV */}
        {!isTablet && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              height: "100%",
              gap: 32,
            }}
          >
            {menuItems.map((item: any, index) => {
              const hasDropdown = !!item.dropdown;

              return (
                <View
                  key={index}
                  // @ts-ignore
                  onMouseEnter={() => {
                    if (hasDropdown) {
                      handleMouseEnter(item.name);
                    }
                  }}
                  onMouseLeave={handleMouseLeave}
                  style={{
                    position: "relative",
                    height: 82,
                    justifyContent: "center",
                  }}
                >
                  <Pressable
                    style={{
                      height: "100%",
                      justifyContent: "center",
                    }}
                  >
                    {/* MENU BUTTON */}
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => router.replace(item.route)}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 5,
                          borderBottomWidth:
                            activeDropdown === item.name ? 2 : 0,
                          borderBottomColor: "#0C477C",
                          paddingBottom: 4,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 14,
                            fontWeight: "700",
                            color:
                              activeDropdown === item.name
                                ? "#0C477C"
                                : "#334155",
                          }}
                        >
                          {item.name}
                        </Text>

                        {hasDropdown && (
                          <Entypo
                            name="chevron-down"
                            size={14}
                            color="#94A3B8"
                          />
                        )}
                      </View>
                    </TouchableOpacity>

                    {/* DROPDOWN */}
                    {activeDropdown === item.name && hasDropdown && (
                      <View
                        style={{
                          position: "absolute",
                          top: 66,
                          left: 0,

                          width:
                            item.name === "Programs" || item.name === "Features"
                              ? 250
                              : 220,

                          backgroundColor: "#fff",
                          borderRadius: 18,
                          paddingVertical: 10,

                          borderWidth: 1,
                          borderColor: "#F1F5F9",

                          shadowColor: "#000",
                          shadowOpacity: 0.08,
                          shadowRadius: 18,
                          elevation: 12,

                          zIndex: 999999,
                        }}
                      >
                        {item.dropdown.map((dropdownItem: any, idx: number) => (
                          <Pressable
                            key={idx}
                            onPress={() => {
                              router.replace(dropdownItem.route);
                              setActiveDropdown(null);
                            }}
                            style={({ hovered }) => ({
                              paddingVertical: 14,
                              paddingHorizontal: 22,
                              backgroundColor: hovered
                                ? "#F8FAFC"
                                : "transparent",
                            })}
                          >
                            <Text
                              style={{
                                fontSize: 13,
                                fontWeight: "600",
                                color: "#334155",
                              }}
                            >
                              {dropdownItem.name}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    )}
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}

        {/* RIGHT SIDE */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 18,
          }}
        >
          {!isTablet && (
            <TouchableOpacity onPress={handleClickSignOut}>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "700",
                  color: "#475569",
                }}
              >
                {isAuthenticated === "true" && sessionUserId
                  ? "   Sign Out"
                  : "   Sign In"}
              </Text>
            </TouchableOpacity>
          )}

          {!isTablet && (
            <TouchableOpacity
              onPress={handleClickGetStarted}
              style={{
                backgroundColor: "#0C477C",
                paddingVertical: 12,
                paddingHorizontal: 24,
                borderRadius: 10,

                shadowColor: "#0C477C",
                shadowOpacity: 0.25,
                shadowRadius: 10,
                elevation: 5,
              }}
            >
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "700",
                  fontSize: 13,
                }}
              >
                Get Started →
              </Text>
            </TouchableOpacity>
          )}

          {/* MOBILE MENU */}
          {isTablet && (
            <TouchableOpacity onPress={() => setMenuOpen(!menuOpen)}>
              <Entypo name="menu" size={30} color="#1E293B" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* isTablet DROPDOWN */}
      {menuOpen && isTablet && (
        <View
          style={{
            position: "absolute",
            top: 82,
            left: 0,
            right: 0,
            backgroundColor: "#fff",
            paddingVertical: 20,

            shadowColor: "#000",
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 10,
          }}
        >
          {menuItems.map((item: any, idx) => (
            <TouchableOpacity
              key={idx}
              style={{
                paddingVertical: 15,
              }}
              onPress={() => {
                router.replace(item.route);
                setMenuOpen(false);
              }}
            >
              <Text
                style={{
                  textAlign: "center",
                  fontWeight: "700",
                  color: "#334155",
                }}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          ))}

          {/* SIGN IN */}
          <TouchableOpacity
            style={{ paddingVertical: 15 }}
            onPress={handleClickSignOut}
          >
            <Text
              style={{
                textAlign: "center",
                fontWeight: "700",
              }}
            >
              {isAuthenticated === "true" && sessionUserId
                ? "   Sign Out"
                : "   Sign In"}
            </Text>
          </TouchableOpacity>

          {/* BUTTON */}
          <TouchableOpacity
            onPress={handleClickGetStarted}
            style={{
              backgroundColor: "#0C477C",
              marginHorizontal: 28,
              marginTop: 10,
              paddingVertical: 15,
              borderRadius: 12,
            }}
          >
            <Text
              style={{
                color: "#fff",
                textAlign: "center",
                fontWeight: "700",
              }}
            >
              Get Started →
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default Header;
