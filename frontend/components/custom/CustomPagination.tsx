import { Picker } from "@react-native-picker/picker";
import React from "react";
import {
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

interface CustomPaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  customIcon?: React.ReactNode;
}

const CustomPagination: React.FC<CustomPaginationProps> = ({
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange,
  customIcon,
}) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 640;

  const handlePrev = () => {
    if (currentPage > 1) onPageChange(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) onPageChange(currentPage + 1);
  };

  return (
    <View className="flex-col items-center justify-between w-full mt-4 space-y-3 sm:flex-row sm:space-y-0">
      {/* Page Info */}
      <Text className="text-gray-700 text-sm">
        Page {currentPage} of {totalPages}
      </Text>

      <View className="flex-row items-center justify-between w-full sm:w-auto space-x-3">
        {/* Rows per page selector */}
        <View
          className={`${
            isMobile ? "flex-col space-y-1" : "flex-row space-x-2"
          } items-center`}
        >
          <Text className="text-gray-700 text-sm text-center sm:text-left">
            Rows per page
          </Text>
          <View className="border border-gray-300 rounded-md bg-gray-50">
            <Picker
              selectedValue={pageSize}
              style={{
                height: 36,
                width: isMobile ? 100 : 90,
                color: "#333",
              }}
              dropdownIconColor="#555"
              onValueChange={(value: any) => onPageSizeChange(Number(value))}
            >
              {[10, 20, 50, 100].map((size) => (
                <Picker.Item key={size} label={`${size}`} value={size} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Pagination Buttons */}
        <View
          className={`flex-row flex-wrap items-center justify-center sm:justify-start ${
            width < 640 ? "gap-3" : "space-x-2"
          }`}
        >
          <TouchableOpacity
            onPress={handlePrev}
            disabled={currentPage === 1}
            className={`px-4 py-2 rounded-lg border border-gray-300 ${
              currentPage === 1
                ? "opacity-50 bg-gray-100"
                : "bg-gray-100 active:bg-gray-200"
            }`}
          >
            <Text className="text-sm text-gray-700 font-medium">Prev</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleNext}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 rounded-lg border border-gray-300 ${
              currentPage === totalPages
                ? "opacity-50 bg-gray-100"
                : "bg-gray-100 active:bg-gray-200"
            }`}
          >
            <Text className="text-sm text-gray-700 font-medium">Next</Text>
          </TouchableOpacity>

          {/* Optional Custom Icon */}
          {customIcon && <View className="ml-3">{customIcon}</View>}
        </View>
      </View>
    </View>
  );
};

export default CustomPagination;
