import { Feather, Ionicons } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import CustomInfoTooltip from "./CustomTooltipInfo";
import SplitActionButton from "./SplitActionButton";

interface Column {
  header: string;
  accessor: string;
  render?: (value: any, row: any) => React.ReactNode;
}

interface CustomTableProps {
  columns: Column[];
  data: any[];
  rowClassName?: (row: any, index: number) => string;

  onView?: (row: any) => void;
  onEdit?: (row: any) => void;
  onDelete?: (row: any) => void;
  enableTooltip?: boolean;
  getCustomActions?: (row: any) => any[] | undefined;
}

const CustomTable: React.FC<CustomTableProps> = ({
  columns,
  data,
  rowClassName,
  onView,
  onEdit,
  onDelete,
  enableTooltip = true,
  getCustomActions,
}) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 640;
  const columnWidth = Math.max(width / columns.length, 150);

  const [tooltipVisible, setTooltipVisible] = React.useState(false);
  const [tooltipText, setTooltipText] = React.useState("");
  const [tooltipAnchor, setTooltipAnchor] = React.useState({ x: 0, y: 0 });

  const getValue = (row: any, accessor: string) => {
    return accessor.split(".").reduce((acc, key) => acc?.[key], row);
  };

  const truncateText = (text: string, maxLength = 12) =>
    text.length > maxLength ? text.slice(0, maxLength) + "......" : text;

  const RenderCellText = ({ value }: { value: any }) => {
    if (typeof value !== "string") {
      return (
        <Text className="text-gray-700 text-sm" numberOfLines={1}>
          {String(value ?? "-")}
        </Text>
      );
    }

    // 🚫 Tooltip disabled → show full text
    if (!enableTooltip) {
      return <Text className="text-gray-700 text-sm text-center">{value}</Text>;
    }

    const isLong = value.length > 12;

    return (
      <Text
        className="text-gray-700 text-sm"
        numberOfLines={1}
        onPress={(e) => {
          if (!enableTooltip || !isLong) return;

          const { pageX, pageY } = e.nativeEvent;
          setTooltipAnchor({ x: pageX, y: pageY });
          setTooltipText(value);
          setTooltipVisible(true);
        }}
        {...(Platform.OS === "web" && enableTooltip
          ? { style: { cursor: "pointer" } }
          : {})}
      >
        {truncateText(value, 12)}
      </Text>
    );
  };

  // 🔹 Reusable Animated Icon Button with cursor pointer
  const AnimatedIconButton = ({
    name,
    color,
    bgColor,
    onPress,
  }: {
    name: keyof typeof Feather.glyphMap;
    color: string;
    bgColor: string;
    onPress?: () => void;
  }) => {
    const scale = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
      Animated.spring(scale, {
        toValue: 1.15,
        useNativeDriver: true,
      }).start();
    };

    const handlePressOut = () => {
      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }).start();
    };

    return (
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        // style={{ cursor: "pointer" }}
      >
        <Animated.View
          style={[
            {
              transform: [{ scale }],
              backgroundColor: bgColor,
              borderRadius: 999,
              padding: 8,
              shadowColor: color,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 3,
              // ✅ Add cursor pointer only for web/desktop
              ...(Platform.OS === "web" ? { cursor: "pointer" } : {}),
            },
          ]}
        >
          <Feather name={name} size={18} color={color} />
        </Animated.View>
      </Pressable>
    );
  };

  const ActionButtons = ({ row }: { row: any }) => {
    const customActions = getCustomActions?.(row);

    const viewAction = onView && {
      label: "View",
      icon: "eye-outline",
      onPress: () => onView(row),
    };

    const defaultActions = [
      onEdit && {
        label: "Edit",
        icon: "create-outline",
        onPress: () => onEdit(row),
      },
      onDelete && {
        label: "Delete",
        icon: "trash-outline",
        onPress: () => onDelete(row),
      },
    ].filter(Boolean);

    let actions: any[] = [];

    if (customActions && customActions.length > 0) {
      actions = [viewAction, ...customActions].filter(Boolean);
    } else {
      actions = [viewAction, ...defaultActions].filter(Boolean);
    }

    if (actions.length === 0) return null;

    return (
      <View className="flex-row justify-center items-center space-x-3">
        <SplitActionButton actions={actions} />
      </View>
    );
  };

  const ActionButtonsForMobile = ({ row }: { row: any }) => {
    const [visible, setVisible] = useState(false);

    const customActions = getCustomActions?.(row);

    const viewAction = onView && {
      label: "View",
      onPress: () => onView(row),
    };

    const defaultActions = [
      onEdit && {
        label: "Edit",
        onPress: () => onEdit(row),
      },
      onDelete && {
        label: "Delete",
        onPress: () => onDelete(row),
      },
    ].filter(Boolean);

    let actions: any[] = [];

    if (customActions && customActions.length > 0) {
      actions = [viewAction, ...customActions].filter(Boolean);
    } else {
      actions = [viewAction, ...defaultActions].filter(Boolean);
    }

    if (actions.length === 0) return null;

    return (
      <>
        {/* Button */}
        <TouchableOpacity
          onPress={() => setVisible(true)}
          style={{
            padding: 10,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: "#e5e7eb",
            backgroundColor: "#f9fafb",
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: "#111",
            }}
          >
            <Text className="text-nowrap font-bold text-gray-700 mr-1">
              Action
            </Text>

            <Ionicons
              name={visible ? "chevron-up" : "chevron-down"}
              size={14}
              color="gray"
            />
          </Text>
        </TouchableOpacity>

        {/* Modal */}
        <Modal visible={visible} transparent animationType="fade">
          <Pressable
            style={{
              flex: 1,
              backgroundColor: "rgba(0,0,0,0.2)",
              justifyContent: "center",
              alignItems: "center",
            }}
            onPress={() => setVisible(false)}
          >
            <View
              style={{
                backgroundColor: "#fff",
                borderRadius: 12,
                padding: 10,
                width: 200,
              }}
            >
              {actions.map((action, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    setVisible(false);
                    action.onPress();
                  }}
                  style={{
                    paddingVertical: 12,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 16,
                      color: "#111",
                    }}
                  >
                    {action.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Pressable>
        </Modal>
      </>
    );
  };

  // 📱 Mobile View
  if (isMobile) {
    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 12,
          paddingVertical: 10,
        }}
      >
        {data.length > 0 ? (
          data.map((row, idx) => (
            <View
              key={idx}
              className="bg-white rounded-2xl mb-4"
              style={{
                padding: 16,
                borderWidth: 1,
                borderColor: "#e5e7eb",

                shadowColor: "#000",
                shadowOpacity: 0.08,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 3 },
                elevation: 3,
              }}
            >
              {/* Content */}
              {columns
                .filter((col) => col.header.toLowerCase() !== "actions")
                .map((col) => (
                  <View
                    key={col.accessor}
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: 12,
                    }}
                  >
                    {/* Label */}
                    <Text
                      style={{
                        width: "42%",
                        fontSize: 14,
                        color: "#6b7280",
                      }}
                    >
                      {col.header}
                    </Text>

                    {/* Value */}
                    <View
                      style={{
                        width: "58%",
                        alignItems: "flex-end",
                      }}
                    >
                      {col.render ? (
                        col.render(getValue(row, col.accessor), row)
                      ) : (
                        <Text
                          style={{
                            fontSize: 14,
                            color: "#111827",
                            textAlign: "right",
                          }}
                        >
                          {String(getValue(row, col.accessor) ?? "-")}
                        </Text>
                      )}
                    </View>
                  </View>
                ))}

              {/* Divider */}
              {columns.find(
                (col) => col.header.toLowerCase() === "actions",
              ) && (
                <>
                  <View
                    style={{
                      height: 1,
                      backgroundColor: "#f1f5f9",
                      marginVertical: 12,
                    }}
                  />

                  {/* Actions */}
                  <View
                    style={{
                      alignItems: "center",
                    }}
                  >
                    <ActionButtonsForMobile row={row} />
                  </View>
                </>
              )}
            </View>
          ))
        ) : (
          <Text className="text-center text-gray-500">No data found</Text>
        )}
      </ScrollView>
    );
  }

  // 💻 Desktop/Table Layout
  return (
    <>
      <View className="bg-white rounded-xl border border-gray-200  w-full">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={true}
          contentContainerStyle={{ minWidth: columns.length * columnWidth }}
        >
          <View className="w-full">
            {/* Header */}
            <View className="flex-row bg-gray-100 border-b border-gray-300">
              {columns.map((col) => (
                <View
                  key={col.accessor}
                  style={{ width: columnWidth }}
                  className="px-4 py-3 justify-center items-center"
                >
                  <Text className="text-gray-800 font-semibold text-sm">
                    {col.header}
                  </Text>
                </View>
              ))}
            </View>

            {/* Rows */}
            {data.length > 0 ? (
              data.map((row, idx) => (
                <View
                  key={idx}
                  className={`flex-row border-b border-gray-200 ${
                    rowClassName ? rowClassName(row, idx) : ""
                  }`}
                >
                  {columns.map((col) => (
                    <View
                      key={col.accessor}
                      style={{ width: columnWidth }}
                      className="px-5 py-4 justify-center items-center"
                    >
                      {col.header.toLowerCase() === "actions" ? (
                        <ActionButtons row={row} />
                      ) : col.render ? (
                        (() => {
                          const rendered = col.render(
                            getValue(row, col.accessor),
                            row,
                          );

                          return typeof rendered === "string" ||
                            typeof rendered === "number" ? (
                            <RenderCellText value={rendered} />
                          ) : (
                            rendered
                          );
                        })()
                      ) : (
                        <RenderCellText value={getValue(row, col.accessor)} />
                      )}
                    </View>
                  ))}
                </View>
              ))
            ) : (
              <View className="p-4">
                <Text className="text-gray-500 text-center">No data found</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
      {enableTooltip && (
        <CustomInfoTooltip
          visible={tooltipVisible}
          onClose={() => setTooltipVisible(false)}
          anchor={tooltipAnchor}
          type="simple"
          text={tooltipText}
        />
      )}
    </>
  );
};

export default CustomTable;
