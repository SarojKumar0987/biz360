import * as Yup from "yup";
export interface InvoiceField {
  name: string;
  label: string;
  keyboardType?: string;
  maxLength?: number;
  inputType?: "integer" | "alpha" | "numeric" | "alphanumeric" | "custom";
  type: "text" | "number" | "textarea" | "button" | "hide";
  width: "large" | "small" | "medium";
  disabled?: boolean;
  options?: any;
}

export const invoiceItemFields: InvoiceField[] = [
  {
    name: "item_name",
    label: "Item Name",
    type: "text",
    keyboardType: "default",
    maxLength: 50,
    inputType: "alpha",
    width: "large",
  },
  {
    name: "sku_item",
    label: "Item SKU / Inventory ID",
    type: "text",
    width: "medium",
    keyboardType: "default",
    maxLength: 40,
    inputType: "alphanumeric",
  },
  {
    name: "unit_of_measure",
    label: "Unit of Measure",
    type: "text",
    width: "medium",
    keyboardType: "default",
    options: [
      { label: "BAGS", value: "BAG" },
      { label: "BALE", value: "BAL" },
      { label: "BUNDLES", value: "BDL" },
      { label: "BUCKLES", value: "BKL" },
      { label: "BILLIONS OF UNITS", value: "BOU" },
      { label: "BOX", value: "BOX" },
      { label: "BOTTLES", value: "BTL" },
      { label: "BUNCHES", value: "BUN" },
      { label: "CANS", value: "CAN" },
      { label: "CUBIC METER", value: "CBM" },
      { label: "CUBIC CENTIMETER", value: "CCM" },
      { label: "CENTIMETER", value: "CMS" },
      { label: "CARTONS", value: "CTN" },
      { label: "DOZEN", value: "DOZ" },
      { label: "DRUM", value: "DRM" },
      { label: "GREAT GROSS", value: "GGR" },
      { label: "GRAMS", value: "GMS" },
      { label: "GROSS", value: "GRS" },
      { label: "GROSS YARDS", value: "GYD" },
      { label: "KILOGRAMS", value: "KGS" },
      { label: "KILOLITRE", value: "KLR" },
      { label: "KILOMETRE", value: "KME" },
      { label: "MILLILITRE", value: "MLT" },
      { label: "METERS", value: "MTR" },
      { label: "METRIC TONS", value: "MTS" },
      { label: "NUMBERS", value: "NOS" },
      { label: "PACKS", value: "PAC" },
      { label: "PIECES", value: "PCS" },
      { label: "PAIRS", value: "PRS" },
      { label: "QUINTAL", value: "QTL" },
      { label: "ROLLS", value: "ROL" },
      { label: "SETS", value: "SET" },
      { label: "SQUARE FEET", value: "SQF" },
      { label: "SQUARE METERS", value: "SQM" },
      { label: "SQUARE YARDS", value: "SQY" },
      { label: "TABLETS", value: "TBS" },
      { label: "TEN GRAMS", value: "TGM" },
      { label: "THOUSANDS", value: "THD" },
      { label: "TONNES", value: "TON" },
      { label: "TUBES", value: "TUB" },
      { label: "US GALLONS", value: "UGS" },
      { label: "UNITS", value: "UNT" },
      { label: "YARDS", value: "YDS" },
      { label: "OTHERS", value: "OTH" },
    ],
    // maxLength: 20,
    // inputType: "alpha",
  },

  {
    name: "unit_price",
    label: "Rate",
    type: "number",
    width: "small",
    keyboardType: "decimal-pad",
    maxLength: 6,
    inputType: "numeric",
  },

  {
    name: "quantity",
    label: "Qty",
    type: "number",
    width: "small",
    keyboardType: "number-pad",
    maxLength: 5,
    inputType: "integer",
  },
  {
    name: "discount_amount",
    label: "Discount",
    type: "number",
    width: "small",
    keyboardType: "decimal-pad",
    maxLength: 5,
    inputType: "numeric",
  },
  {
    name: "taxable_value",
    label: "GST Value",
    type: "number",
    width: "medium",
    disabled: true,
  },
  {
    name: "hsn_code",
    label: "HSN/SAC",
    type: "text",
    width: "small",
  },
  {
    name: "select_gst_rate",
    label: "Select GST Rate",
    type: "text",
    width: "large",
  },

  {
    name: "sgst_rate",
    label: "SGST",
    type: "text",
    width: "medium",
    disabled: true,
  },
  {
    name: "igst_rate",
    label: "IGST",
    type: "text",
    width: "medium",
    disabled: true,
  },
  {
    name: "cgst_rate",
    label: "CGST",
    type: "text",
    width: "medium",
    disabled: true,
  },
  {
    name: "tax_amount",
    label: "Tax Amount",
    type: "number",
    width: "medium",
    disabled: true,
  },
  {
    name: "total_amount",
    label: "Total Amount",
    type: "number",
    width: "medium",
    disabled: true,
  },
  {
    name: "add_item",
    label: "Add",
    type: "button",
    width: "medium",
  },
  {
    name: "tax_type",
    label: "Add",
    type: "hide",
    width: "medium",
  },
  {
    name: "sgst_amount",
    label: "Add",
    type: "hide",
    width: "medium",
  },
  {
    name: "igst_amount",
    label: "Add",
    type: "hide",
    width: "medium",
  },
  {
    name: "cgst_amount",
    label: "Add",
    type: "hide",
    width: "medium",
  },
  {
    name: "discount_type",
    label: "",
    type: "hide",
    width: "small",
  },
  {
    name: "inventory_id",
    label: "Inventory ID",
    type: "hide",
    width: "medium",
  },
  {
    name: "invoice_item_id",
    label: "",
    type: "hide",
    width: "medium",
  },
];

export const buildInvoiceItemValidationSchema = () => {
  const shape: Record<string, any> = {};

  invoiceItemFields.forEach((field) => {
    if (
      field.type === "button" ||
      field.type === "hide" ||
      field.name === "hsn_code"
    )
      return;

    switch (field.type) {
      case "text":
      case "textarea":
        shape[field.name] = Yup.string()
          .trim()
          .required(`${field.label} is required`);
        break;

      case "number":
        shape[field.name] = Yup.number()
          .typeError(`${field.label} must be a number`)
          .required(`${field.label} is required`)
          .min(0, `${field.label} cannot be negative`);
        break;

      default:
        break;
    }
  });

  return Yup.object().shape(shape);
};
