import { Ionicons } from "@expo/vector-icons";
import React, { useRef, useState } from "react";

import {
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Portal } from "react-native-paper";

interface ActionItem {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}

interface SplitActionButtonProps {
  actions: ActionItem[];
  defaultLabel?: string;
  defaultIcon?: keyof typeof Ionicons.glyphMap;
  width?: number;
}

const BUTTON_HEIGHT = 40;
const ARROW_WIDTH = 40;
const MAX_DROPDOWN_HEIGHT = 220;
const ITEM_HEIGHT = 48;
const SplitActionButton: React.FC<SplitActionButtonProps> = ({
  actions,
  defaultLabel = "Action",
  defaultIcon = "list",
}) => {
  const [dropdownUp, setDropdownUp] = useState(false);
  const buttonRef = useRef<any>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedAction, setSelectedAction] = useState<ActionItem | null>(null);
  const [position, setPosition] = useState({
    x: 0,
    y: 0,
    height: 0,
  });
  const actualHeight = actions.length * ITEM_HEIGHT;

  const dropdownHeight = Math.min(actualHeight, MAX_DROPDOWN_HEIGHT);

  const openMenu = () => {
    if (buttonRef.current) {
      const node = buttonRef.current;

      const rect = node.getBoundingClientRect();

      // const dropdownHeight = actions.length * 48;

      const shouldOpenUp = rect.bottom + dropdownHeight > window.innerHeight;

      setDropdownUp(shouldOpenUp);

      setPosition({
        x: rect.left,
        y: rect.top,
        height: rect.height,
      });

      setMenuVisible(true);
    }
  };

  const activeLabel = selectedAction?.label || defaultLabel;
  const activeIcon = selectedAction?.icon || defaultIcon;

  return (
    <>
      {/* ================= BUTTON ================= */}
      <TouchableOpacity
        ref={(ref) => {
          if (ref) {
            buttonRef.current = ref;
          }
        }}
        onPress={openMenu} // FULL AREA CLICKABLE
        activeOpacity={0.8}
        className="flex-row bg-white border border-gray-300 rounded-lg overflow-hidden"
        style={{ height: BUTTON_HEIGHT }}
      >
        {/* LEFT CONTENT */}
        <View className="flex-row items-center justify-center flex-1 h-full px-3">
          {/* <Ionicons
      name={activeIcon}
      size={18}
      color="#4f46e5"
      style={{ marginRight: 6 }}
    /> */}
          <Text numberOfLines={1} className="font-medium text-center">
            {activeLabel}
          </Text>
        </View>

        {/* DIVIDER */}
        <View className="w-[1px] bg-gray-300" />

        {/* ARROW (PERFECT CENTER) */}
        <View
          style={{
            width: ARROW_WIDTH,
            height: "100%",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Ionicons name="chevron-down" size={18} />
        </View>
      </TouchableOpacity>

      {/* ================= DROPDOWN ================= */}
      {menuVisible && (
        <Portal>
          {/* SCREEN CATCHER */}
          <Pressable
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
            onPress={() => setMenuVisible(false)}
          />

          {/* DROPDOWN */}
          <View
            style={{
              position: "fixed",
              left: position.x,
              top: dropdownUp
                ? position.y - dropdownHeight - 6
                : position.y + position.height + 6,
              zIndex: 9999,
              maxHeight: MAX_DROPDOWN_HEIGHT,
              // width: 220,
            }}
            className="bg-white border border-gray-300 rounded-2xl overflow-hidden"
          >
            <ScrollView
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
              keyboardShouldPersistTaps="handled"
            >
              {actions.map((item, index) => (
                <Pressable
                  key={index}
                  onPress={() => {
                    item.onPress();
                    setMenuVisible(false);
                  }}
                  className="flex-row items-center px-4 py-3"
                  style={{ height: ITEM_HEIGHT }}
                >
                  <Ionicons
                    name={item.icon}
                    size={16}
                    style={{ marginRight: 10 }}
                  />
                  <Text className="text-sm">{item.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
          {/* <View
            style={{
              position: "fixed",
              left: position.x,
              top: dropdownUp
                ? position.y - dropdownHeight - 6
                : // actions.length * 48 - 6
                  position.y + position.height + 6,
              zIndex: 9999,
            }}
            className="bg-white border border-gray-300 rounded-2xl"
          >
            {actions.map((item, index) => (
              <Pressable
                key={index}
                onPress={() => {
                  item.onPress();
                  setMenuVisible(false);
                }}
                className="flex-row items-center px-4 py-3"
              >
                <Ionicons
                  name={item.icon}
                  size={16}
                  style={{ marginRight: 10 }}
                />
                <Text className="text-sm">{item.label}</Text>
              </Pressable>
            ))}
          </View> */}
        </Portal>
      )}
    </>
  );
};

export default SplitActionButton;
