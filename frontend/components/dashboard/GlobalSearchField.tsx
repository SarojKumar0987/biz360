import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { View } from "react-native";

interface Props {
  value?: string;
  onChange?: (val: string) => void;
  placeHolder?: string;
  hight?: number;
  positionTop?: string;
}

const GlobalSearchField: React.FC<Props> = ({
  value = "",
  onChange,
  placeHolder,
  hight = 10,
  positionTop = "3",
}) => {
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      onChange?.(localValue);
    }, 400);

    return () => clearTimeout(timer);
  }, [localValue]);

  return (
    <View className="flex-1 flex justify-center ">
      {/* Desktop Search */}
      <View className="hidden md:flex items-center   ">
        <Ionicons
          name="search"
          size={16}
          className={`
            absolute left-3 top-${positionTop}  text-gray-400
          `}
        />

        <input
          value={localValue}
          onChange={(e) => setLocalValue(e.target.value)}
          type="text"
          placeholder={placeHolder}
          className={`
            h-${hight}
            w-full
            pl-9 pr-4
            text-sm
            rounded-full
            border border-gray-200
            bg-gray-100
            focus:bg-white
            focus:ring-2 focus:ring-blue-500
            outline-none
            transition
  `}
        />
      </View>

      {/* Mobile Search Icon */}
      <button
        className="md:hidden p-2 rounded-full hover:bg-gray-100"
        onClick={() => setShowMobileSearch(true)}
      >
        <Ionicons name="search" size={20} />
      </button>

      {/* Mobile Expand Search */}
      {showMobileSearch && (
        <View className="fixed top-14 left-0 w-full px-4 md:hidden z-50">
          {/* <View className="relative "> */}
          <Ionicons
            name="search"
            size={18}
            className="absolute left-3 top-3 text-gray-400"
          />

          <input
            autoFocus
            value={localValue}
            onChange={(e) => setLocalValue(e.target.value)}
            type="text"
            placeholder="Search programs..."
            className="
                w-full h-10
                pl-10 pr-10
                rounded-full
                border border-gray-200
                bg-white
                shadow-md
                focus:ring-2 focus:ring-blue-500
                outline-none
              "
          />

          <button
            onClick={() => setShowMobileSearch(false)}
            className="absolute right-3 top-2"
          >
            <Ionicons name="close" size={20} />
          </button>
        </View>
        // </View>
      )}
    </View>
  );
};

export default GlobalSearchField;
