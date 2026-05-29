import AsyncStorage from "@react-native-async-storage/async-storage";
import { Dimensions, Platform, StyleSheet } from "react-native";
import * as Yup from "yup";

export const BASE_URL = process.env.EXPO_PUBLIC_BASE_URL || "";
export const IMAGE_BASE_URL = BASE_URL.replace(/\/api\/?$/, "/storage");

export const USER_TOKEN = "authToken";
export const REFRESH_TOKEN = "refreshToken";

export const getImageUrl = (filePath?: string | null): string => {
  if (!filePath) return "";

  const baseUrl = IMAGE_BASE_URL.replace(/\/$/, "");
  const path = String(filePath).replace(/^\//, "");

  return `${baseUrl}/${path}`;
};

export const storage = {
  setGstId: (id: string) => AsyncStorage.setItem("gstId", id),
  setBusinessId: (id: string) => AsyncStorage.setItem("businessId", id),
  setReportId: (id: string) => AsyncStorage.setItem("reportId", id),
  setAARequestId: (id: string) => AsyncStorage.setItem("aaRequestId", id),
  setBusinessMobile: (mobile: string) =>
    AsyncStorage.setItem("businessMobile", mobile),
  setOnboardingStatus: (status: string) =>
    AsyncStorage.setItem("onboardingStatus", status),
};

export const prepareFile = async (file: any) => {
  if (!file) return null;

  if (typeof file === "string") {
    return file;
  }

  if (!file?.uri) return null;

  // 🌐 WEB
  if (Platform.OS === "web") {
    const response = await fetch(file.uri);
    const blob = await response.blob();

    return new File([blob], file.name || "upload.jpg", {
      type: file.type || blob.type || "image/jpeg",
    });
  }

  // 📱 MOBILE
  return {
    uri: file.uri,
    name: file.name || "upload.jpg",
    type:
      file.type ||
      (file.name?.endsWith(".pdf") ? "application/pdf" : "image/jpeg"),
  };
};

let LOGIN_SOURCE: string | null = null;
export const getLoginType = (
  expected?: "admin_login" | "user_login",
): boolean | string | null => {
  if (LOGIN_SOURCE) return expected ? LOGIN_SOURCE === expected : LOGIN_SOURCE;
  AsyncStorage.getItem("source").then((v) => (LOGIN_SOURCE = v));
  return expected ? false : null;
};

export const getRefreshToken = async () => {
  return await AsyncStorage.getItem("refreshToken");
};
export const getMobileNumber = async () => {
  return await AsyncStorage.getItem("mobile");
};
export const getuserId = async () => {
  return await AsyncStorage.getItem("userId");
};
export const getbusinessId = async () => {
  return await AsyncStorage.getItem("businessId");
};
export const getreportId = async () => {
  return await AsyncStorage.getItem("reportId");
};
export const getaaRequestId = async () => {
  return await AsyncStorage.getItem("aaRequestId");
};
export const getOnboardingStatus = async () => {
  return await AsyncStorage.getItem("onboardingStatus");
};
export const getEntityType = async () => {
  return await AsyncStorage.getItem("entityType");
};
export const getGSTId = async () => {
  return await AsyncStorage.getItem("gstId");
};
export const getLoginSource = async () => {
  return await AsyncStorage.getItem("source");
};
export const getAdminRole = async () => {
  return await AsyncStorage.getItem("admin_role");
};
export const getAdminId = async () => {
  return await AsyncStorage.getItem("adminId");
};
export const getIsEnabled2fa = async () => {
  return await AsyncStorage.getItem("is_enabled_2fa");
};
export const getBusinessMobileNo = async () => {
  return await AsyncStorage.getItem("businessMobile");
};
export const getProfileIncompleteStatus = async () => {
  return await AsyncStorage.getItem("isProfileIncomplete");
};
export const getisUserActiveProfileIncompleteStatus = async () => {
  return await AsyncStorage.getItem("isUserActiveProfileIncomplete");
};
export const getisUserProfileCompleteStatus = async () => {
  return await AsyncStorage.getItem("isProfileCompleted");
};
export const getBusinessIndustryStatus = async () => {
  return await AsyncStorage.getItem("hasIndustrySet");
};
export const getBCConsentUrl = async () => {
  return await AsyncStorage.getItem("bcConsentUrl");
};
export const getBusiness = async () => {
  return await AsyncStorage.getItem("businesses");
};
export const businessProfileData = async () => {
  return await AsyncStorage.getItem("businessProfileData");
};

export const getAnchorData = async () => {
  return await AsyncStorage.getItem("anchorData");
};

const siteConfig = {
  // Admin //
  ADMIN_SEND_OTP: "/admin/send-otp",
  ADMIN_VERIFY_OTP: "/admin/verify-otp",
  CREATE_NEW_ADMIN: "/admin/management/create",
  GET_ALL_ADMIN: "/admin/management/index",
  GET_SINGLE_SHOW_ADMIN: "/admin/management/single_show",
  UPDATE_ADMIN_BY_ADMIN: "/admin/management/update",
  DELETE_ADMIN_BY_ADMIN: "/admin/management/delete",
  GET_ADMIN_PROFILE: "/admin/profile/view_self",
  UPDATE_ADMIN_DETAILS: "/admin/profile/update_self",
  IS_2FA_ENABLED_STATUS: "/admin/profile/2fa_status",
  ADMIN_EMAIL_VERIFY_SEND_OTP: "/admin/profile/email_otp",
  ADMIN_VERIFY_EMAIL_OTP: "/admin/profile/email_verify_otp",

  // Users //
  SEND_OTP: "/user/send-otp",
  VERIFY_OTP: "/user/verify-otp",
  REFRESH_TOKEN: "/refresh-token",
  USER_REGISTER: "/user/business/profile",
  USER_ID_GST_ONBOARD: "/user/business/gst_verify",
  GST_ONBOARD_WITHOUT_USER_ID: "/user/business/gst_verify",
  EMAIL_VERIFY_SEND_OTP: "/user/business/email_otp",
  VERIFY_EMAIL_OTP: "/user/business/email_verify_otp",
  ONBOARD_PROFILE_DETAILS: "/user/business/onboard_profile",
  AA_GENERATE_URL: "/user/business/aa_generate_url",
  GET_CALLBACK: "/user/business/aa_status",
  BUSINESS_REPORT: "/user/business/report",
  BUSINESS_USER_SKIP: "/user/business/profile_skip",
  PRIMARY_USER_PROFILE: "/user/business/profile_all_details",
  GST_STORE_PROFILE: "/user/business/store_profile",
  GET_GST_PROFILE_DATA: "/user/business/data_gst",
  UPLOAD_DOCUMENT_MANUALLY: "/user/business/update_proofs",
  VERIFY_ACCOUNT: "/user/business/verify_account",
  INDUSTRY_PROFILE: "/user/business/industry_profile",
  ENABLED_2FA: "/user/business/update_2fa_status",
  BHARAT_CONNECT_ONBOARD: "/user/bharat_connect/business_onboard",
  BHARAT_CONNECT_ONBOARD_URL: "/user/bharat_connect/bharat_onboard_url",
  SALE_INVOICE_PREFERANCE_SINGLE: "/user/invoice/preference_single",
  GET_BUSINESS_DATA_BY_BUSINESS_ID: "/user/business/data_profile",
  CREATE_INVOICE_PREFERANCE: "/user/invoice/preference_create",
  GET_PROGRAMS: "/user/get_details/programs/all_details",
  UPDATE_INVOICE_PREFERANCE: "/user/invoice/preference_update",
  MASTER_HSN_SAC: "/user/invoice/master_hsn_sac",
  // SEARCH_CUSTOMER: "/user/get_details/search_customer",
  SEARCH_CUSTOMER: "/user/customer/search-new",
  // SEARCH_EXISTING_CUSTOMER: "/user/get_details/exiting_search",
  SEARCH_EXISTING_CUSTOMER: "/user/customer/search-existing",
  CREATE_CUSTOMER: "/user/customer/create_draft",
  PUBLISH_DRAFT: "/user/customer/publish_draft",
  INVOICE_TO_DRAFT: "/user/customer/update_invoice",
  DELETE_INVOICE: "/user/customer/cancel_draft",
  GET_ALL_INSTITUTION: "/user/business/aa_institutions",

  INVOICE_Life_Cycle: "/user/customer/life_cycle",
  PUBLISH_TO_DRAFT: "/user/customer/revert",
  GET_INVOICE_PREFERANCE: "/user/get_details/invoice",
  ADD_ADDRESS_SALES_INVOICE: "/user/customer/new_address",
  UPDATE_CUSTOMER_SALES_INVOICE: "/user/customer/update_customer",
  GET_ALL_STATE: "/user/invoice/master_state",
  GET_ALL_SALES_INVOICE: "/user/customer/all",
  GET_INVOICE_DRAFT: "/user/customer/get_draft",
  GET_ITEMS: "/user/customer/get_items",
  CREATE_ITEMS: "/user/customer/create_items",
  UPDATE_ITEMS: "/user/customer/update_items",
  DELETE_ITEMS: "/user/customer/removes_items",
  INVENTORY_SEARCH: "/user/customer/inventory_search",
  SEND_NOTIFICATION: "/user/notifications/send",
  GET_QUOTATION_DRAFT: "/user/quotations/all",
  CREATE_QUOTATION_DRAFT: "/user/quotations/create",
  DELETE_QUOTATION: "/user/quotations/delete",
  CREATE_QUOTATION_ADD_ITEM: "/user/quotations/add-item",
  GET_QUOTATION_DRAFT_BY_ID: "/user/quotations",
  GET_QUOTATION_ITEM_BY_QUOTATION_ID: "/user/quotations/get_items",
  GET_QUOTATION_LIFECYCLE: "/user/quotations/get_lifecycle",
  QUOTATION_SAVE_DRAFT: "/user/quotations/saveQuotationDraft",
  QUOTATION_GET_QUOTATION_PAYMENT_TERM: "/user/quotations/payment-terms",
  QUOTATION_PUBLISH: "/user/quotations/publishQuotation",
  QUOTATION_REVERT_TO_DRAFT: "/user/quotations/revert",
  QUOTATION_SEND: "/user/purchase-orders/send",
  BID_LISTING: "/user/bid/list",
  BID_NEGOTIATE: "/user/purchase-orders/negotiate",
  IS_ANCHOR_PROGRAM: "/user/program/is_anchor",
  QUOTATION_BID_ACCEPT: "/user/bid/accept",
  QUOTATION_BID_REJECT: "/user/bid/reject",
  APPROVE_PROGRAM_MEMBERSHIP: "/admin/program/membership/approve",
  APPROVE_PROGRAM_ANCHOR: "/user/program/membership/approve",
  REJECT_PROGRAM_MEMBERSHIP: "/admin/program/membership/reject",
  REVOKE_PROGRAM_MEMBERSHIP: "/admin/program/revoke-membership",
  REJECT_PROGRAM_ANCHOR: "/user/program/membership/reject",
  REVOKE_PROGRAM_ANCHOR: "/user/program/leave_program",
  PURCHASE_ORDER_LIST: "/user/purchase-orders/list",
  JOIN_PROGRAM: "/user/program/join_program",
  GET_PURCHASE_ORDER_BY_ID: "/user/purchase-orders",
  GET_PURCHASE_ORDER_LIFECYCLE: "/user/purchase-orders/life_cycle",
  GET_PURCHASE_ORDER_ITEM: "/user/purchase-orders/purchase-order-items",
  LEAVE_PROGRAM_BY_BUSINESS_ID: "/user/program/leave_program",
  PURCHASE_ORDER_PUBLISH: "/user/purchase-orders/publish",
  PURCHASE_ORDER_SAVE_DRAFT: "/user/purchase-orders/save-draft",
  PURCHASE_ORDER_REOPEN: "/user/purchase-orders/reopen",
  PURCHASE_ORDER_SEND_TO_SELLER: "/user/purchase-orders/send",
  PREORDER_LIST: "/user/pre-orders/list",
  PREORDER_ACCEPT: "/user/pre-orders/accept",
  PREORDER_REJECT: "/user/pre-orders/reject",
  PREORDER_CONVERT_TO_INVOICE: "/user/pre-orders/convert-to-invoice",
};

export default siteConfig;

// adminFields //
export const ADMIN_FIELDS = [
  {
    label: "Full Name",
    name: "name",
    type: "text",
    placeholder: "Enter full name",
  },
  {
    label: "Email",
    name: "email",
    type: "email",
    placeholder: "Enter email address",
  },
  {
    label: "Phone Number",
    name: "phone",
    type: "number",
    placeholder: "Enter 10 digit phone number",
  },
  {
    label: "Designation",
    name: "designation",
    type: "text",
    placeholder: "Enter designation",
  },
  {
    label: "User Role",
    name: "user_role",
    type: "select",
    placeholder: "Select role",
    options: [
      { label: "Select role", value: "" },
      { label: "Admin", value: "admin" },
      { label: "Support Executive", value: "support_executive" },
      { label: "Accountant", value: "accountant" },
    ],
  },
  {
    label: "Department",
    name: "department",
    type: "select",
    placeholder: "Select department",
    options: [
      { label: "Select department", value: "" },
      { label: "Operations", value: "Operations" },
      { label: "IT", value: "IT" },
      { label: "Finance", value: "Finance" },
    ],
  },
];

export const adminInitialValues = {
  name: "",
  email: "",
  phone: "",
  designation: "",
  user_role: "",
  department: "",
};

export const adminValidationSchema = Yup.object({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  phone: Yup.string()
    .matches(/^[0-9]{10}$/, "Invalid phone number")
    .required("Phone is required"),
  user_role: Yup.string().required("Role is required"),
  department: Yup.string().required("Department is required"),
  designation: Yup.string().required("Designation is required"),
});

export const YES_NO_OPTIONS = [
  { label: "Yes", value: "Yes" },
  { label: "No", value: "No" },
];

export const ACTIVE_INACTIVE_OPTIONS = [
  { label: "Active", value: "Active" },
  { label: "In-Active", value: "In-Active" },
];

export const PROGRAM_TYPE_OPTIONS = [
  // { label: "Marketplace", value: "MARKETPLACE" },
  { label: "Financing", value: "FINANCING" },
  { label: "Supply Chain", value: "SUPPLY_CHAIN" },
  { label: "Promotion", value: "PROMOTION" },
  { label: "Custom", value: "CUSTOM" },
];

export const VISIBILITY_OPTIONS = [
  { label: "Public", value: "PUBLIC" },
  { label: "Private", value: "PRIVATE" },
];

export const PROGRAM_STATUS_OPTIONS = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
];

export const ANCHOR_ASSIGNMENT_OPTIONS = [
  { label: "Auto", value: "auto" },
  { label: "Manual", value: "manual" },
];

export const ANCHOR_TYPE_OPTIONS = [
  { label: "Business", value: "BUSINESS" },
  { label: "Corporate", value: "CORPORATE" },
  { label: "Institution", value: "INSTITUTION" },
  { label: "Marketplace", value: "MARKETPLACE" },
];

export const ANCHOR_OPTIONS = [
  {
    label: "BizHub Pvt Ltd",
    value: "b1234567-89ab-cdef-0123-456789abcdef",
  },
  {
    label: "Super Traders",
    value: "b9876543-21ab-cdef-9876-abcdef123456",
  },
  {
    label: "Global Retail Corp",
    value: "b4567890-12ab-cdef-3456-abcdef987654",
  },
];

export const programMandatoryFields = (values?: any) => [
  { name: "program_name", label: "Program Name", type: "text" },
  { name: "program_code", label: "Program Code", type: "text" },
  {
    name: "program_type",
    label: "Program Type",
    type: "select",
    options: PROGRAM_TYPE_OPTIONS,
  },

  ...(values?.program_type === "CUSTOM"
    ? [
        {
          name: "custom_program_type",
          label: "Custom Program Type",
          type: "text",
        },
      ]
    : []),

  {
    name: "visibility",
    label: "Visibility",
    type: "select",
    options: VISIBILITY_OPTIONS,
  },
  {
    name: "program_status",
    label: "Program Status",
    type: "select",
    options: PROGRAM_STATUS_OPTIONS,
  },
  { name: "start_date", label: "Program Start Date", type: "date" },
  { name: "end_date", label: "End Date", type: "date" },
  { name: "max_members", label: "Max Members", type: "number" },
];

export const programOptionalFields = (
  values: any,
  businessBankOptions: any[],
  lenderList: any[],
) => [
  {
    name: "anchor_type",
    label: "Anchor Type",
    type: "select",
    options: ANCHOR_TYPE_OPTIONS,
  },

  ...(values?.anchor_type === "BUSINESS"
    ? [
        {
          name: "anchor_id",
          label: "Anchor",
          type: "single_select",
          options: businessBankOptions,
        },
      ]
    : []),
  {
    name: "is_financing_enabled",
    label: "Financing Enabled",
    type: "select",
    options: PROGRAM_STATUS_OPTIONS,
  },
  {
    name: "is_promotion_enabled",
    label: "Promotion Enabled",
    type: "select",
    options: PROGRAM_STATUS_OPTIONS,
  },
  {
    name: "is_incentive_enabled",
    label: "Incentive Enabled",
    type: "select",
    options: PROGRAM_STATUS_OPTIONS,
  },
  {
    name: "show_leaderboard",
    label: "Show Leaderboard",
    type: "select",
    options: PROGRAM_STATUS_OPTIONS,
  },
  {
    name: "is_exclusive_program",
    label: "Exclusive Program",
    type: "select",
    options: PROGRAM_STATUS_OPTIONS,
  },

  {
    name: "allow_auto_approval",
    label: "Allow Auto Approval",
    type: "select",
    options: PROGRAM_STATUS_OPTIONS,
  },
  {
    name: "notification_enabled",
    label: "Notifications Enabled",
    type: "select",
    options: PROGRAM_STATUS_OPTIONS,
  },
  {
    name: "supports_invoice_financing",
    label: "Supports Invoice Financing",
    type: "select",
    options: PROGRAM_STATUS_OPTIONS,
  },
  {
    name: "auto_finance_on_invoice",
    label: "Auto Finance on Invoice",
    type: "select",
    options: PROGRAM_STATUS_OPTIONS,
  },
  {
    name: "is_default_marketplace",
    label: "Default Marketplace Program",
    type: "select",
    options: PROGRAM_STATUS_OPTIONS,
  },
  {
    name: "lenders",
    label: "Lenders",
    type: "multi-autocomplete",
    options: lenderList,
    max: 5,
  },
  {
    name: "program_description",
    label: "Program Description",
    type: "textarea",
  },
  { name: "terms_conditions", label: "Terms & Conditions", type: "textarea" },

  { name: "program_logo", label: "Program Logo", type: "image" },
  {
    name: "program_highlights",
    label: "Program Highlights",
    type: "multi-text",
    placeholder: "Type highlight and press Enter",
    max: 5,
  },
];

export const getCustomerColumns = () => [
  { key: "customer_name", label: "Customer Name" },
  { key: "gstin", label: "GSTIN" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "pincode", label: "Pincode" },
];

export const customerFiltersConfig: any = [
  { key: "customer_name", label: "Customer Name", type: "text" },
  { key: "gstin", label: "GSTIN", type: "text" },
  { key: "city", label: "City", type: "text" },
];

export const programSchemeFields = (
  values: any = {},
  lenderOptions: any[] = [],
) => {
  const baseFields: any[] = [
    { name: "scheme_name", label: "Scheme Name", type: "text" },
    {
      name: "scheme_type",
      label: "Scheme Type",
      type: "select",
      options: [
        { label: "Financing", value: "FINANCING" },
        { label: "Custom", value: "CUSTOM" },
      ],
    },
    {
      name: "financing_type",
      label: "Financing Type",
      type: "select",
      options: [
        { label: "Buyer", value: "BUYER" },
        { label: "Seller", value: "SELLER" },
      ],
    },

    { name: "min_amount", label: "Min Amount", type: "number" },
    { name: "max_amount", label: "Max Amount", type: "number" },
    { name: "interest_rate_start", label: "Interest Rate (%)", type: "number" },
    {
      name: "processing_fee_start",
      label: "Processing Fee (%)",
      type: "number",
    },
    { name: "tenure_months", label: "Tenure (Months)", type: "number" },

    {
      name: "lender_id",
      label: "Select Lender",
      type: "single_select",
      placeholder: "Search lender",
      required: true,
      options: lenderOptions,
    },

    {
      name: "lender_type",
      label: "Lender Type",
      type: "single_select",
      placeholder: "Auto filled",
      disabled: true,
      options: lenderOptions.map((l) => ({
        label: l.type,
        value: l.type,
      })),
    },

    {
      name: "risk_category",
      label: "Risk Category",
      type: "select",
      options: [
        { label: "Low", value: "LOW" },
        { label: "Medium", value: "MEDIUM" },
        { label: "High", value: "HIGH" },
      ],
    },
    {
      name: "business_age_years",
      label: "Business Age (Years)",
      type: "number",
    },
    {
      type: "key_value",
      name: "eligibility",
      label: "Eligibility Criteria",
    },
    {
      type: "key_value",
      name: "rules_json",
      label: "Rules",
    },
    {
      type: "multi_file",
      name: "docs",
      label: "Documents",
    },
  ];

  const mediaFields: any[] =
    values?.documents_required?.map((doc: string, index: number) => ({
      name: `media_${index}`,
      label: `Upload ${doc}`,
      type: "image",
    })) || [];

  return [...baseFields, ...mediaFields];
};

export const programCampaignFields = (values: any = {}) => [
  { name: "campaign_name", label: "Campaign Name", type: "text" },

  {
    name: "campaign_type",
    label: "Campaign Type",
    type: "select",
    options: [
      { label: "Discount", value: "DISCOUNT" },
      { label: "Cashback", value: "CASHBACK" },
      { label: "Volume", value: "VOLUME" },
    ],
  },

  {
    name: "target_audience",
    label: "Target Audience",
    type: "select",
    options: [
      { label: "Buyer", value: "BUYER" },
      { label: "Seller", value: "SELLER" },
      { label: "Both", value: "BOTH" },
    ],
  },

  { name: "start_date", label: "Start Date", type: "date" },
  { name: "end_date", label: "End Date", type: "date" },

  { name: "discount_percentage", label: "Discount %", type: "number" },
  { name: "max_discount", label: "Max Discount", type: "number" },
  { name: "min_invoice_value", label: "Min Invoice Value", type: "number" },
  { name: "total_budget", label: "Total Budget", type: "number" },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Active", value: "ACTIVE" },
      { label: "Inactive", value: "INACTIVE" },
      { label: "Draft", value: "DRAFT" },
    ],
  },
  {
    type: "key_value",
    name: "eligibility",
    label: "Eligibility Criteria",
  },
  {
    type: "multi_file",
    name: "docs",
    label: "Documents",
  },
];

const { width } = Dimensions.get("window");

export const inviteProgramFields = (values?: any) => [
  {
    name: "email",
    label: "Email",
    type: "text",
    placeholder: "inviteuser@mail.com",
  },
  {
    name: "phone",
    label: "Phone",
    type: "number",
    placeholder: "9123456780",
  },
  {
    name: "max_usage",
    label: "Max Usage",
    type: "number",
    placeholder: "5",
  },
  {
    name: "auto_approve",
    label: "Auto Approve",
    type: "switch",
  },
];

export const booleanToStatus = (val?: boolean | number | null) =>
  val === true || val === 1 ? "ACTIVE" : "INACTIVE";

export const statusToBoolean = (val?: string) => val === "ACTIVE";

export async function getLocalizedRoute(path: string) {
  const code = await AsyncStorage.getItem("user_country_code");
  if (code === "IN") return `/in${path}`;
  return path;
}

export const productEnums = {
  itemType: [
    { label: "Goods", value: "goods" },
    { label: "Services", value: "service" },
  ],

  priceType: [
    { label: "Fixed", value: "fixed" },
    { label: "Starting From", value: "starting_from" },
    { label: "Negotiable", value: "negotiable" },
    { label: "RFQ", value: "rfq" },
  ],

  taxType: [
    { label: "Taxable", value: "taxable" },
    { label: "Exempt", value: "exempt" },
    { label: "Nil Rated", value: "nil_rated" },
    { label: "Zero Rated", value: "zero_rated" },
  ],

  status: [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
  ],
  yesNo: [
    { label: "Yes", value: 1 },
    { label: "No", value: 0 },
  ],
};

export const styles: any = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  container: { flex: 1 },
  textAccent: { color: "#B52020" },

  // Header
  header: {
    height: 70,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    justifyContent: "center",
    paddingHorizontal: 20,
    zIndex: 50,
  },
  headerInner: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoContainer: { flexDirection: "row", alignItems: "center", gap: 8 },
  logoText: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0C477C",
    letterSpacing: -0.5,
  },
  headerNavHiddenOnMobile: {
    display: width > 768 ? "flex" : "none",
    flexDirection: "row",
    gap: 24,
  },
  navLinkText: { fontSize: 13, fontWeight: "700", color: "#334155" },
  headerAuth: { flexDirection: "row", alignItems: "center", gap: 16 },
  signInText: { color: "#475569", fontSize: 13, fontWeight: "700" },
  getStartedBtn: {
    backgroundColor: "#0C477C",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  getStartedBtnText: { color: "#fff", fontSize: 13, fontWeight: "700" },

  // Hero
  heroSection: {
    paddingTop: 60,
    paddingBottom: 100,
    alignItems: "center",
    paddingHorizontal: 20,
    backgroundColor: "#f8fafc",
  },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(12, 71, 124, 0.05)",
    borderColor: "rgba(12, 71, 124, 0.1)",
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 24,
  },
  heroBadgeText: {
    color: "#0C477C",
    fontSize: 10,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: width > 768 ? 48 : 32,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
    lineHeight: width > 768 ? 56 : 40,
    marginBottom: 16,
  },
  heroTitleAccent: {
    color: "#B52020",
    fontWeight: "800",
    borderBottomWidth: 6,
    borderBottomColor: "rgba(181, 32, 32, 0.3)",
  },
  heroSub: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    maxWidth: 600,
    lineHeight: 22,
    marginBottom: 32,
    fontWeight: "500",
  },
  heroButtons: {
    flexDirection: width > 480 ? "row" : "column",
    gap: 16,
    marginBottom: 24,
    width: "100%",
    justifyContent: "center",
  },
  primaryBtn: {
    backgroundColor: "#0C477C",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  secondaryBtn: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryBtnText: { color: "#334155", fontWeight: "700", fontSize: 14 },
  heroFeatures: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 10,
  },
  heroFeatureText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  dashboardImageContainer: {
    marginTop: 60,
    width: "100%",
    maxWidth: 1110,
    alignItems: "center",
    position: "relative",
  },
  dashboardImage: {
    width: "100%",
    height: width > 768 ? 625 : 198,
    borderRadius: 12,
    backgroundColor: "#0f172a",
    transform: [{ perspective: 1000 }, { rotateX: "2deg" }],
  },

  // Hero Floating Glass Cards
  glassCard: {
    position: "absolute",
    backgroundColor: "rgba(255, 255, 255, 0.98)",
    width: 220,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.8)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
    borderLeftWidth: 4,
    borderLeftColor: "#0C477C",
    zIndex: 10,
  },
  glassCardTopLeft: { top: 50, left: -40 },
  glassCardTopRight: { top: -20, right: -40 },
  glassCardBottomLeft: { bottom: -40, left: -20 },
  glassCardBottomRight: { bottom: -20, right: -30 },
  glassCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBadge: {
    fontSize: 9,
    fontWeight: "900",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
  },
  glassCardTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  glassCardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  rowLabel: { fontSize: 10, color: "#475569", fontWeight: "700" },
  rowValue: { fontSize: 10, color: "#64748b" },
  rowValueLite: { fontSize: 10, color: "#64748b", marginBottom: 4 },
  glassCardAmount: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0f172a",
    marginTop: 4,
    letterSpacing: -0.5,
  },

  // Stats
  statsWrapper: { paddingHorizontal: 20, marginTop: -40, zIndex: 20 },
  statsContainer: {
    backgroundColor: "#0C477C",
    borderRadius: 16,
    padding: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: width > 768 ? 20 : 10,
    shadowColor: "#0C477C",
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.4,
    shadowRadius: 30,
    elevation: 10,
  },
  statBox: {
    width: width > 768 ? "18%" : "45%",
    alignItems: "center",
    marginVertical: 10,
  },
  statValue: {
    color: "#fff",
    fontSize: width > 768 ? 16 : 14,
    fontWeight: "700",
  },
  statLabel: {
    color: "#bfdbfe",
    fontSize: 9,
    fontWeight: "700",
    textTransform: "uppercase",
    marginTop: 4,
    letterSpacing: 0.5,
  },

  // Global Section Styles
  sectionHeader: {
    alignItems: "center",
    marginBottom: 40,
    paddingHorizontal: 20,
    marginTop: 20,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(12, 71, 124, 0.05)",
    borderColor: "rgba(12, 71, 124, 0.1)",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 12,
  },
  badgeText: {
    color: "#0C477C",
    fontSize: 10,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
    marginBottom: 12,
    lineHeight: 36,
  },
  sectionDesc: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    maxWidth: 600,
  },

  // About (Orbit)
  aboutSection: { backgroundColor: "#fff", paddingVertical: 60 },
  aboutContent: {
    flexDirection: width > 768 ? "row" : "column",
    paddingHorizontal: 20,
    gap: 40,
    alignItems: "center",
    justifyContent: "center",
    maxWidth: 1200,
    alignSelf: "center",
  },
  orbitContainer: {
    width: 300,
    height: 300,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  orbitDashedCircle: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderStyle: "dashed",
  },
  orbitRipple: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: "#bfdbfe",
  },
  orbitCenter: {
    width: 90,
    height: 90,
    backgroundColor: "#fff",
    borderRadius: 45,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#0C477C",
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  orbitCenterText: {
    color: "#0C477C",
    fontWeight: "900",
    fontSize: 14,
    marginTop: 4,
    letterSpacing: -0.5,
  },
  orbitNode: {
    position: "absolute",
    width: 64,
    height: 64,
    backgroundColor: "#fff",
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#f1f5f9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    marginLeft: -32,
    marginTop: -32,
    zIndex: 20,
  },
  orbitNodeText: {
    fontSize: 7,
    fontWeight: "700",
    color: "#334155",
    textTransform: "uppercase",
    marginTop: 4,
    textAlign: "center",
  },
  aboutTextContainer: { flex: 1, maxWidth: 500 },
  aboutH3: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  aboutP: { fontSize: 14, color: "#475569", marginBottom: 24, lineHeight: 22 },
  listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 12,
    backgroundColor: "#f8fafc",
    padding: 10,
    borderRadius: 8,
  },
  listIconBlue: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
  },
  listIconGreen: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
  },
  listText: {
    fontSize: 13,
    color: "#334155",
    fontWeight: "500",
    flex: 1,
    marginTop: 2,
  },

  // Features
  featuresSection: {
    paddingVertical: 60,
    backgroundColor: "#f8fafc",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 20,
    justifyContent: "space-between",
    maxWidth: 1200,
    alignSelf: "center",
  },
  featureCard: {
    backgroundColor: "#fff",
    width: width > 768 ? "23%" : "48%",
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  featureIconWrap: {
    width: 40,
    height: 40,
    backgroundColor: "#f8fafc",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  featureDesc: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 16,
    lineHeight: 18,
  },
  knowMoreBtn: { flexDirection: "row", alignItems: "center" },
  knowMoreText: { fontSize: 12, fontWeight: "700", color: "#0C477C" },

  // Advantages
  advantagesSection: { backgroundColor: "#0f172a", paddingVertical: 80 },
  advantageCard: {
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    width: 260,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
    position: "relative",
  },
  advTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 16,
  },
  advList: { fontSize: 12, color: "#cbd5e1", marginBottom: 10 },
  highImpactBadge: {
    position: "absolute",
    top: -10,
    alignSelf: "center",
    backgroundColor: "#0C477C",
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
  },
  highImpactText: {
    color: "#fff",
    fontSize: 8,
    fontWeight: "900",
    textTransform: "uppercase",
  },

  // Programs
  programsSection: { paddingVertical: 80, backgroundColor: "#fff" },
  programsContainer: {
    flexDirection: width > 768 ? "row" : "column",
    paddingHorizontal: 20,
    gap: 24,
    maxWidth: 1200,
    alignSelf: "center",
  },
  tabsCol: { flex: width > 768 ? 0.35 : 1, gap: 10 },
  tabBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  tabBtnActive: { backgroundColor: "#f8fafc", borderColor: "#0C477C" },
  tabIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  tabBtnText: { fontSize: 14, fontWeight: "700", color: "#475569" },
  tabBtnTextActive: { color: "#0f172a" },
  tabContentArea: {
    flex: width > 768 ? 0.65 : 1,
    backgroundColor: "#f8fafc",
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  tabContentTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  tabContentDesc: { fontSize: 14, color: "#475569", marginBottom: 20 },
  tabContentImage: { width: "100%", height: 220, borderRadius: 12 },

  // Success Stories specific
  storyTag: {
    alignSelf: "flex-start",
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 12,
  },
  storyTagText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
  },
  storyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  storyDesc: {
    fontSize: 12,
    color: "#475569",
    marginBottom: 12,
    lineHeight: 18,
  },
  storyHighlight: {
    fontSize: 14,
    fontWeight: "900",
    color: "#B52020",
    marginBottom: 12,
  },

  // Testimonials specific
  testiCard: {
    backgroundColor: "#1e293b",
    width: width > 768 ? 400 : 300,
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#334155",
  },
  stars: { flexDirection: "row", gap: 4, marginBottom: 12 },
  testiQuote: {
    fontSize: 14,
    color: "#cbd5e1",
    fontStyle: "italic",
    marginBottom: 16,
    lineHeight: 22,
  },
  testiAuthorRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  testiAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#475569",
    alignItems: "center",
    justifyContent: "center",
  },
  testiAvatarText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  testiName: { color: "#fff", fontSize: 14, fontWeight: "700" },
  testiCompany: { color: "#60a5fa", fontSize: 10, textTransform: "uppercase" },

  // CTA
  ctaSection: {
    backgroundColor: "#0C477C",
    paddingVertical: 60,
    alignItems: "center",
    paddingHorizontal: 20,
  },
  ctaForm: {
    width: "100%",
    maxWidth: 800,
    flexDirection: width > 768 ? "row" : "column",
    gap: 12,
    justifyContent: "center",
  },
  ctaInput: {
    flex: width > 768 ? 1 : undefined,
    width: width > 768 ? undefined : "100%",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
    fontSize: 14,
    color: "#0f172a",
    fontWeight: "500",
  },
  ctaFooterText: {
    color: "#bfdbfe",
    fontSize: 12,
    fontWeight: "500",
    marginTop: 24,
    letterSpacing: 0.5,
  },

  // Footer
  footer: {
    backgroundColor: "#020617",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  footerTop: {
    marginBottom: 40,
    maxWidth: 1200,
    alignSelf: "center",
    width: "100%",
  },
  footerDesc: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 16,
    maxWidth: 500,
  },
  footerLinksGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 40,
    maxWidth: 1200,
    alignSelf: "center",
    width: "100%",
  },
  footerCol: { width: width > 768 ? "30%" : "45%", marginBottom: 20 },
  footerTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  footerLink: {
    color: "#94a3b8",
    fontSize: 12,
    marginBottom: 10,
    fontWeight: "500",
  },
  footerBottom: {
    borderTopWidth: 1,
    borderTopColor: "#1e293b",
    paddingTop: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    maxWidth: 1200,
    alignSelf: "center",
    width: "100%",
  },
  footerCopy: { color: "#64748b", fontSize: 12 },
  footerPowered: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
});
