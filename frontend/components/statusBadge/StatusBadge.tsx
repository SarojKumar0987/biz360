import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export type InvoiceStatus =
  | "DRAFT"
  | "PUBLISHED"
  | "ISSUED"
  | "SENT_TO_BUYER"
  | "SEND"
  | "VIEWED_BY_BUYER"
  | "ACCEPTED_BY_BUYER"
  | "REJECTED_BY_BUYER"
  | "PAYMENT_REQUESTED"
  | "PAYMENT_LINK_SENT"
  | "PARTIALLY_PAID"
  | "PAID"
  | "UNPAID"
  | "OVERDUE"
  | "CANCELLED"
  | "FINANCE_REQUESTED"
  | "FINANCE_APPROVED"
  | "FINANCE_REJECTED"
  | "REJECTED"
  | "RECEIVED"
  | "RETURNED"
  | "FINANCE_DISBURSED";

export type BadgeType =
  | "success"
  | "info"
  | "warning"
  | "error"
  | "neutral"
  | "default";

const statusToBadgeType: Record<InvoiceStatus, BadgeType> = {
  DRAFT: "info",
  ISSUED: "info",
  SENT_TO_BUYER: "info",
  SEND: "info",
  VIEWED_BY_BUYER: "info",
  REJECTED: "error",
  RECEIVED: "warning",
  RETURNED: "error",

  ACCEPTED_BY_BUYER: "success",
  PAID: "success",
  PUBLISHED: "success",
  FINANCE_APPROVED: "success",
  FINANCE_DISBURSED: "success",
  FINANCE_REQUESTED: "warning",
  PARTIALLY_PAID: "warning",
  PAYMENT_REQUESTED: "warning",
  PAYMENT_LINK_SENT: "warning",

  OVERDUE: "error",
  REJECTED_BY_BUYER: "error",
  CANCELLED: "error",
  FINANCE_REJECTED: "error",
  UNPAID: "error",
};

interface StatusBadgeProps {
  message: string;
  type?: BadgeType;
  status?: InvoiceStatus;
  onClose?: () => void;
}

const badgeStyles: Record<BadgeType, string> = {
  success: "bg-green-100 border border-green-300",
  info: "bg-blue-100 border border-blue-300",
  warning: "bg-yellow-100 border border-yellow-300",
  error: "bg-red-100 border border-red-300",
  neutral: "bg-gray-100 border border-gray-300",
  default: "bg-purple-100 border border-purple-300",
};

const textStyles: Record<BadgeType, string> = {
  success: "text-green-700",
  info: "text-blue-700",
  warning: "text-yellow-700",
  error: "text-red-700",
  neutral: "text-gray-700",
  default: "text-purple-700",
};

const closeStyles: Record<BadgeType, string> = {
  success: "bg-green-200 text-green-800",
  info: "bg-blue-200 text-blue-800",
  warning: "bg-yellow-200 text-yellow-800",
  error: "bg-red-200 text-red-800",
  neutral: "bg-gray-200 text-gray-800",
  default: "bg-purple-200 text-purple-800",
};

const StatusBadge: React.FC<StatusBadgeProps> = ({
  message,
  type,
  status,
  onClose,
}) => {
  if (!message) return null;

  const resolvedType: BadgeType =
    type ??
    (status
      ? (statusToBadgeType[status as InvoiceStatus] ?? "default")
      : "info");

  return (
    <View
      className={`self-center mt-3 px-3 py-2 rounded-full flex-row items-center ${badgeStyles[resolvedType]}`}
    >
      <Text
        className={`text-[13px] font-medium ${textStyles[resolvedType]}`}
        style={{ marginRight: onClose ? 6 : 0 }}
      >
        {message}
      </Text>
      {onClose && (
        <TouchableOpacity
          onPress={onClose}
          activeOpacity={0.7}
          className={`w-4 h-4 rounded-full items-center justify-center ${closeStyles[resolvedType]}`}
        >
          {/* <Text className="text-[10px] font-bold leading-[10px]">✕</Text> */}
          <Ionicons name="close" size={10} color="#000" />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default StatusBadge;
