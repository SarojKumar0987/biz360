import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import moment from "moment";
import { Platform } from "react-native";

export const formatGstRates = (rates: any) => {
  try {
    const parsed = typeof rates === "string" ? JSON.parse(rates) : rates;

    if (!Array.isArray(parsed)) return "";

    return parsed.map((r) => `${r}%`).join(", ");
  } catch {
    return "";
  }
};

// Calculate due date based on invoice date and credit period
export const calculateDueDate = (invoiceDate: Date, creditPeriod: number) => {
  if (!invoiceDate || !creditPeriod) return null;

  const date = new Date(invoiceDate);
  date.setDate(date.getDate() + creditPeriod);
  return date;
};

export const parseUTCToLocalDateOnly = (utcString: string | Date | null) => {
  if (!utcString) return null;

  const d = new Date(utcString);

  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

// Auto increment invoice number and decide input disable state

export const getInvoiceNumberConfig = ({
  latestInvoiceNumber,
  incrementInvoice,
  invoicePrefix,
}: {
  latestInvoiceNumber?: string;
  incrementInvoice?: boolean;
  invoicePrefix?: string;
}) => {
  let baseNumber = 0;

  // Extract numeric part from latest invoice (e.g. Invoice/1001)
  if (latestInvoiceNumber) {
    const match = latestInvoiceNumber.match(/(\d+)$/);
    baseNumber = match ? Number(match[1]) : 0;
  }

  const nextNumber = baseNumber + 1;
  const prefix = invoicePrefix || "Invoice";

  return {
    invoiceNumber: `${prefix}/${nextNumber}`,
    isDisabled: incrementInvoice === true,
  };
};

// Format date to specified format (e.g., "DD MMM YYYY")
export function formatDate(
  dateString: string,
  format: string = "DD-MM-YYYY",
): string {
  if (!dateString) return "";

  let date: Date | null = null;

  // ISO or timestamp
  if (!isNaN(Date.parse(dateString))) {
    date = new Date(dateString);
  }

  // DD-MM-YYYY or DD/MM/YYYY
  if (!date && /^(\d{2})[-/](\d{2})[-/](\d{4})$/.test(dateString)) {
    const [, dd, mm, yyyy] = dateString.match(
      /^(\d{2})[-/](\d{2})[-/](\d{4})$/,
    )!;
    date = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  }

  if (!date || isNaN(date.getTime())) return "";

  const map: Record<string, string> = {
    YYYY: date.getFullYear().toString(),
    MM: String(date.getMonth() + 1).padStart(2, "0"),
    DD: String(date.getDate()).padStart(2, "0"),
    hh: String(date.getHours()).padStart(2, "0"),
    mm: String(date.getMinutes()).padStart(2, "0"),
    ss: String(date.getSeconds()).padStart(2, "0"),
  };

  return format.replace(/YYYY|MM|DD|hh|mm|ss/g, (m) => map[m]);
}

export const formatDateAndTime = (date: string) => {
  if (!date || date === "N/A") return "N/A";

  return moment(date).format("DD MMM YYYY, hh:mm A");
};

export const formatInDateOnly = (date: string) => {
  if (!date || date === "N/A") return "N/A";

  return moment(date).format("DD/MM/YYYY");
};

// format date to YYYY-MM-DD

export function formatDateOnly(value: any) {
  if (!value) return "";
  const date = new Date(value);
  if (isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0]; // YYYY-MM-DD
}

// state stateCode from gstin and return state name and code
export interface StateItem {
  state_code: string;
  state_name: string;
  gst_code: string;
}

export const getStateFromGSTINStorage = async (
  gstin: string,
  format: "code" | "stateName" | "both" = "both",
): Promise<string | null> => {
  try {
    if (!gstin || gstin.length < 2) return null;

    const storedStates = await AsyncStorage.getItem("states");
    if (!storedStates) return null;

    const states: StateItem[] = JSON.parse(storedStates);

    const gstStateCode = gstin.substring(0, 2);

    const matchedState = states.find(
      (state: any) => state.gst_code === gstStateCode,
    );

    if (!matchedState) return null;

    switch (format) {
      case "code":
        // return GST numeric code (27, 07 etc.)
        return matchedState.gst_code;

      case "stateName":
        return matchedState.state_name;

      case "both":
      default:
        // Example: Maharashtra - 27
        return `${matchedState.state_name} - ${matchedState.gst_code}`;
    }
  } catch (error) {
    console.log("Error fetching state from storage", error);
    return null;
  }
};

export const formatNotificationTime = (dateString: string) => {
  const triggeredTime = new Date(dateString).getTime();
  const now = Date.now();

  let diff = now - triggeredTime;

  // future safeguard (UTC mismatch fix)
  if (diff < 0) diff = Math.abs(diff);

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const months = Math.floor(diff / (1000 * 60 * 60 * 24 * 30));
  const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365));

  if (seconds < 60) return `${seconds} sec ago`;
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  if (days < 30) return `${days} day ago`;
  if (months < 12) return `${months} month ago`;

  return `${years} year ago`;
};

export const getDayDifference = (from: Date, to: Date) => {
  const start = moment(from).startOf("day");
  const end = moment(to).startOf("day");
  const diffDays = end.diff(start, "days");
  return Math.max(diffDays, 0);
};

export const loadSessionData = async () => {
  try {
    const [userId, isAuthenticated, businessId] = await Promise.all([
      AsyncStorage.getItem("userId"),

      AsyncStorage.getItem("isAuthenticated"),

      AsyncStorage.getItem("businessId"),
    ]);

    return {
      userId,
      isAuthenticated,
      businessId,
    };
  } catch (error) {
    console.log("Load Session Error:", error);

    return {
      userId: null,
      isAuthenticated: null,
      businessId: null,
    };
  }
};

export const handleSignOut = async () => {
  try {
    const lastRoute = await AsyncStorage.getItem("last_route");
    // Clear local storage / async storage
    await AsyncStorage.clear();

    // If running on web also clear browser localStorage
    if (Platform.OS === "web") {
      window.localStorage.clear();
    }

    if (lastRoute) {
      await AsyncStorage.setItem("last_route", lastRoute);
    }

    // Redirect to login
    router.replace("/login");
  } catch (error) {
    console.log("Error signing out:", error);
  }
};
