import * as Yup from "yup";

export type Field = {
  label: string;
  name: string;
  type:
    | "text"
    | "number"
    | "email"
    | "textarea"
    | "select"
    | "file"
    | "multiSelect";
  required?: boolean;
  options?: { label: string; value: any }[];
  accept?: string;
  keyboardType?: string;
  maxLength?: number;
  inputType?: string;
};

export const YES_NO_OPTIONS = [
  { label: "Yes", value: 1 },
  { label: "No", value: 0 },
];

/* ================= INVOICE CONFIG ================= */

export const invoiceConfigFields: Field[] = [
  {
    label: "Invoice Prefix",
    name: "invoice_prefix",
    type: "text",
    keyboardType: "text",
    maxLength: 50,
    inputType: "alpha",
  },
  {
    label: "Invoice Start Number",
    name: "invoice_number",
    type: "number",
    keyboardType: "number-pad",
    maxLength: 10,
    inputType: "numeric",
  },
  {
    label: "Auto Increment",
    name: "increment_invoice",
    type: "select",
    options: YES_NO_OPTIONS,
  },
  {
    label: "Default Credit Period (Days)",
    name: "credit_period",
    type: "number",
    keyboardType: "number-pad",
    maxLength: 4,
    inputType: "numeric",
  },
  {
    label: "Auto Calculate Due Date",
    name: "calculate_due_date",
    type: "select",
    options: YES_NO_OPTIONS,
  },
  {
    label: "Allow Back-dated Invoice",
    name: "backdated_invoice",
    type: "select",
    options: YES_NO_OPTIONS,
  },
  {
    label: "Invoice Template",
    name: "invoice_template",
    type: "select",
    options: [
      { label: "Standard", value: "1" },
      { label: "Modern", value: "2" },
    ],
  },
  {
    label: "Default Paper Size",
    name: "paper_size",
    type: "select",
    options: [
      { label: "A4", value: "A4" },
      { label: "A5", value: "A5" },
    ],
  },
  {
    label: "Show QR Code",
    name: "qr_code",
    type: "select",
    options: YES_NO_OPTIONS,
  },
  {
    label: "Enable e-Way Bill (Yes/No)",
    name: "eway_bill",
    type: "select",
    options: YES_NO_OPTIONS,
  },
  // just a divider
  {
    label: "Tally Sync Enabled (Yes/No)",
    name: "tally_sync_enabled",
    type: "select",
    options: YES_NO_OPTIONS,
  },
  {
    label: "Enable e-Invoice (Yes/No)",
    name: "e_invoice",
    type: "select",
    options: YES_NO_OPTIONS,
  },
];

/* ================= IDENTITY ================= */

export const invoiceIdentityFields: Field[] = [
  {
    label: "Business Name",
    name: "business_name",
    type: "text",
    required: true,
  },
  { label: "GSTIN", name: "gstin", type: "text" },
  {
    label: "Place of Supply",
    name: "place_of_supply",
    type: "select",
    options: [
      { label: "06 - Haryana", value: "06" },
      { label: "07 - Delhi", value: "07" },
    ],
  },
  { label: "Business Contact", name: "business_contact", type: "number" },
  { label: "Business Email", name: "business_email", type: "email" },
  // { label: "", name: "divider", type: "text" },
  { label: "Business Address", name: "business_address", type: "textarea" },
  {
    label: "Business Logo",
    name: "business_logo",
    type: "file",
    accept: ".png,.jpg,.jpeg",
  },
];

/* ================= BANK DETAILS ================= */

export const bankDetailsFields: Field[] = [
  // {
  //   label: "Default Bank",
  //   name: "bank_details",
  //   type: "select",
  //   options: [
  //     { label: "HDFC Bank", value: "hdfc" },
  //     { label: "ICICI Bank", value: "icici" },
  //     { label: "Axis Bank", value: "axis" },
  //   ],
  // },
  {
    label: "Default Bank",
    name: "bank_details",
    type: "text",
    required: true,
  },
  {
    label: "Show Bank Details on Invoice",
    name: "show_bank_details",
    type: "select",
    options: YES_NO_OPTIONS,
  },
  { label: "Default Payment Mode Label", name: "payment_label", type: "text" },
];

/* ================= FOOTER ================= */

export const invoiceFotterFields: Field[] = [
  {
    label: "Authorized Signatory",
    name: "signatory_name",
    type: "text",
    maxLength: 80,
    inputType: "alpha",
  },
  {
    label: "Show Authorized Signatory Name",
    name: "show_signatory_name",
    type: "select",
    options: YES_NO_OPTIONS,
  },
  {
    label: "Show Authorized Signatory Sign",
    name: "show_signatory_sign",
    type: "select",
    options: YES_NO_OPTIONS,
  },
  {
    label: "Default Term & Condition",
    name: "terms_conditions",
    type: "textarea",
    maxLength: 200,
    inputType: "custom",
  },
  { label: "Invoice GST Declaration", name: "invoice_notes", type: "textarea" },
  {
    label: "Upload Signature",
    name: "signatory_sign",
    type: "file",
  },
];

// Valiadtion Chek

export const validationSchema = Yup.object({
  business_id: Yup.string().required("Business ID is required"),
  businessName: Yup.string().required("Business name is required"),
  gstin: Yup.string().required("GSTIN is required"),
  // placeOfSupply: Yup.string().required("Place of supply is required"),
  business_contact: Yup.string()
    .required("Business contact is required")
    .matches(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit mobile number"),
  business_email: Yup.string()
    .email("Invalid email")
    .required("Email is required"),
  business_address: Yup.string().required("Address is required"),
  business_logo: Yup.mixed().required("Business logo is required"),

  hsn_sac: Yup.array().min(1, "At least one HSN/SAC is required").required(),

  ...invoiceConfigFields.reduce((acc: any, f: any) => {
    acc[f.name] = Yup.string().required(`${f.label} is required`);
    return acc;
  }, {}),

  ...bankDetailsFields.reduce((acc: any, f: any) => {
    acc[f.name] = Yup.string().required(`${f.label} is required`);
    return acc;
  }, {}),

  ...invoiceFotterFields.reduce((acc: any, f: any) => {
    acc[f.name] = Yup.mixed().required(`${f.label} is required`);
    return acc;
  }, {}),
});
