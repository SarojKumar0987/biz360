import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Animated, Dimensions } from "react-native";

const SidebarContext = createContext<any>(null);
const SCREEN_WIDTH = Dimensions.get("window").width;

export const SidebarProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const slideAnim = useRef(new Animated.Value(-240)).current;
  const widthAnim = useRef(new Animated.Value(SCREEN_WIDTH)).current;

  const toggleSidebar = () => setIsOpen((prev) => !prev);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: isOpen ? 0 : -300,
        duration: 300,
        useNativeDriver: false,
      }),
      Animated.timing(widthAnim, {
        toValue: isOpen ? SCREEN_WIDTH - 300 : SCREEN_WIDTH,
        duration: 300,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isOpen]);

  const contentOffset = slideAnim.interpolate({
    inputRange: [-300, 0],
    outputRange: [0, 300],
  });

  return (
    <SidebarContext.Provider
      value={{ isOpen, toggleSidebar, slideAnim, contentOffset, widthAnim }}
    >
      {children}
    </SidebarContext.Provider>
  );
};

export const useSidebar = () => useContext(SidebarContext);
