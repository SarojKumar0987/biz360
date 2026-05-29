import * as Yup from "yup";
export const manualPaymentDetailsInitialValues = {
  invoice_no: "",
  buyer_name: "",
  total_amount: "",
  request_mode: "",
  due_date: "",
  request_amount: "",
  bank_details: "",
  upi_id: "",
  next_due_date: "",
  remarks: "",
};

export type InputType =
  | "numeric"
  | "integer"
  | "alpha"
  | "alphanumeric"
  | "custom";

export type SelectOption = {
  label: string;
  value: string;
};

export type ManualPaymentField = {
  name: string;
  label: string;
  type: "text" | "number" | "select" | "date" | "file" | "textarea";
  width?: "small" | "medium" | "full";
  keyboardType?: any;
  maxLength?: number;
  inputType?: InputType;
  option?: SelectOption[];
  disabled?: boolean;
};

export const manualPaymentDetailsFields: ManualPaymentField[] = [
  {
    name: "invoice_no",
    label: "Invoice Number",
    type: "text",
    width: "medium",
    keyboardType: "numeric",
    maxLength: 20,
    inputType: "numeric",
    disabled: true,
  },
  {
    name: "buyer_name",
    label: "Buyer Name",
    type: "text",
    width: "medium",
    keyboardType: "default",
    maxLength: 100,
    inputType: "alpha",
    disabled: true,
  },
  {
    name: "total_amount",
    label: "Total Amount",
    type: "number",
    width: "medium",
    keyboardType: "decimal-pad",
    maxLength: 10,
    inputType: "numeric",
    disabled: true,
  },
  {
    name: "request_mode",
    label: "Amount Request Mode(Full/Partial)",
    type: "select",
    width: "medium",
    option: [
      { label: "Full Payment", value: "Full" },
      { label: "Partial Payment", value: "Partial" },
    ],
  },
  {
    name: "due_date",
    label: "Due Date",
    type: "text",
    width: "medium",
    disabled: true,
  },
  {
    name: "request_amount",
    label: "Request Amount",
    type: "number",
    width: "medium",
    keyboardType: "decimal-pad",
    maxLength: 10,
    inputType: "numeric",
    disabled: false,
  },
  {
    name: "due_amount",
    label: "Due Amount",
    type: "number",
    width: "medium",
    keyboardType: "decimal-pad",
    maxLength: 10,
    inputType: "numeric",
    disabled: true,
  },
  {
    name: "bank_details",
    label: "Bank Details",
    type: "text",
    width: "medium",
    disabled: true,
  },

  //   {
  //     name: "bank_details",
  //     label: "Bank Details",
  //     type: "select",
  //     width: "medium",
  //     option: [
  //       { label: "A Bank", value: "IMAGE" },
  //       { label: "B Bank", value: "PDF" },
  //     ],
  //     disabled: false,
  //   },
  {
    name: "upi_id",
    label: "UPI Details (Optional)",
    type: "text",
    width: "medium",
    keyboardType: "default",
    maxLength: 100,
    inputType: "alphanumeric",
    disabled: false,
  },
  {
    name: "next_due_date",
    label: "Next Due Date",
    type: "date",
    width: "medium",
    disabled: false,
  },
  {
    name: "remarks",
    label: "Remarks (Optional)",
    type: "textarea",
    width: "full",
    keyboardType: "default",
    maxLength: 600,
    disabled: false,
  },
];

export const buildManualPaymentDetailsFormValidationSchema = () =>
  Yup.object().shape({
    invoice_no: Yup.string()
      .required("Invoice number is required")
      .max(20, "Maximum 20 characters allowed"),

    buyer_name: Yup.string()
      .required("Buyer name is required")
      .max(100, "Maximum 100 characters allowed"),

    total_amount: Yup.number()

      .typeError("Total amount must be numeric")
      .required("Total amount is required")
      .positive("Amount must be greater than 0"),

    request_mode: Yup.string().required("Amount request mode is required"),

    // due_date: Yup.date()
    //   .typeError("Invalid date")
    //   .required("Due date is required"),

    request_amount: Yup.number()
      .transform((value, originalValue) =>
        originalValue === "" ? undefined : value,
      )
      .typeError("Request amount must be numeric")
      .required("Request amount is required")
      .positive("Amount must be greater than 0")

      .max(
        Yup.ref("total_amount"),
        "Request amount cannot exceed total amount",
      ),

    bank_details: Yup.string().required("Bank details are required"),

    upi_id: Yup.string().nullable().notRequired(),

    next_due_date: Yup.date().when("request_mode", {
      is: "PARTIAL",
      then: (schema) =>
        schema.required("Next due date is required for partial payment"),
      otherwise: (schema) => schema.notRequired(),
    }),

    remarks: Yup.string()
      .max(600, "Maximum 600 characters allowed")
      .notRequired(),
  });
