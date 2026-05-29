import * as Yup from "yup";
export const manualPaymentInitialValues = {
  invoice_no: "",
  buyer_name: "",
  total_amount: "",
  payment_date: "",
  received_amount: "",
  due_amount: "",
  payment_mode: "",
  transaction_reference: "",
  bank_details: "",
  bank_name: "",

  // proof_type: "",
  payment_proof: "",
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

export const manualPaymentFields: ManualPaymentField[] = [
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
    name: "received_amount",
    label: "Received Amount",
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
    name: "payment_date",
    label: "Payment Date",
    type: "date",
    width: "medium",
    disabled: false,
  },
  {
    name: "payment_mode",
    label: "Payment Method",
    type: "select",
    width: "medium",
    option: [
      { label: "Cash", value: "CASH" },
      { label: "UPI", value: "UPI" },
      { label: "Bank Transfer", value: "BANK_TRANSFER" },
      { label: "Cheque", value: "CHEQUE" },
    ],
  },
  //  {
  //   name: "request_mode",
  //   label: "Payment Mode(Full/Partial)",
  //   type: "select",
  //   width: "medium",
  //   option: [
  //     { label: "Full Payment", value: "FULL" },
  //     { label: "Partial Payment", value: "PARTIAL" },
  //   ],
  // },

  {
    name: "bank_details",
    label: "Paid To Account",
    type: "text",
    width: "medium",
    disabled: true,
  },

  {
    name: "transaction_reference",
    label: "Transaction No/UTR",
    type: "text",
    width: "medium",
    keyboardType: "default",
    maxLength: 70,
    inputType: "alphanumeric",
    disabled: false,
  },
  {
    name: "bank_name",
    label: "Bank Name",
    type: "text",
    width: "medium",
    disabled: true,
  },

  //   {
  //     name: "proof_type",
  //     label: "Upload Proof Type",
  //     type: "select",
  //     width: "medium",
  //     option: [
  //       { label: "Image", value: "IMAGE" },
  //       { label: "PDF", value: "PDF" },
  //     ],
  //   },
  {
    name: "payment_proof",
    label: "Upload Payment Proof",
    type: "file",
    width: "medium",
  },
  {
    name: "remarks",
    label: "Remarks (Optional)",
    type: "textarea",
    width: "full",
    keyboardType: "default",
    maxLength: 500,
  },
];

export const buildManualPaymentFormValidationSchema = () =>
  Yup.object().shape({
    received_amount: Yup.number()
      .typeError("Received amount must be numeric")
      .required("Received amount is required")
      .positive("Amount must be greater than 0")
      .max(
        Yup.ref("total_amount"),
        "Received amount cannot exceed total amount",
      ),
    // .test(
    //   "max-total",
    //   "Received amount total amount se jyada nahi ho sakta",
    //   function (value) {
    //     const { total_amount } = this.parent;
    //     if (!value || !total_amount) return true;
    //     return Number(value) <= Number(total_amount);
    //   },
    // ),

    payment_date: Yup.date().required("Payment date is required"),

    payment_mode: Yup.string().required("Payment method is required"),
    payment_proof: Yup.mixed().required("Payment proof is required"),

    transaction_reference: Yup.string().when("payment_mode", {
      is: (val: string) => val && val !== "CASH",
      then: (schema) => schema.required("Transaction reference is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

    remarks: Yup.string().max(500, "Remarks must be less than 500 characters"),
  });
