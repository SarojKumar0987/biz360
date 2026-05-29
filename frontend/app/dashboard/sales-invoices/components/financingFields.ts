import * as Yup from "yup";
import { ManualPaymentField } from "./manualPaymentFields";
const generateDayOptions = () => {
  const options = [];

  // first value
  options.push({ label: "1 Days", value: "1" });

  let current = 1;

  // +5 till 30
  while (current < 30) {
    current += 5;
    options.push({ label: `${current} Days`, value: `${current}` });
  }

  // +10 till 50
  while (current < 50) {
    current += 10;
    options.push({ label: `${current} Days`, value: `${current}` });
  }

  // +15 till 100
  while (current < 100) {
    current += 15;
    if (current > 100) current = 100;
    options.push({ label: `${current} Days`, value: `${current}` });
  }

  return options;
};

export const financingFields: ManualPaymentField[] = [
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
    name: "finance_amount",
    label: "Finance Amount",
    type: "number",
    width: "medium",
    keyboardType: "decimal-pad",
    maxLength: 10,
    inputType: "numeric",
    disabled: false,
  },
  {
    name: "financing_type",
    label: "Financing Type",
    type: "select",
    width: "medium",
    option: [
      { label: "Internal", value: "INTERNAL" },
      { label: "External", value: "EXTERNAL" },
    ],
    disabled: true,
  },
  // {
  //   name: "financing_tenure",
  //   label: "Financing Tenure",
  //   type: "select",
  //   width: "medium",
  //   option: generateDayOptions(),
  //   disabled: false,
  // },
  // {
  //   name: "in_principal_limit_checked",
  //   label: "Within Principal Limit?",
  //   type: "select",
  //   width: "medium",
  //   option: [
  //     { label: "Yes", value: "1" },
  //     { label: "No", value: "0" },
  //   ],
  // },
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

export const financingInitialValues = {
  invoice_no: "",
  buyer_name: "",
  total_amount: "",
  finance_amount: "",
  financing_type: "",
  // financing_tenure: "",
  remarks: "",
};

export const buildFinancingValidationSchema = () =>
  Yup.object().shape({
    invoice_no: Yup.string()
      .required("Invoice Number is required")
      .max(20, "Maximum 20 characters allowed"),

    buyer_name: Yup.string()
      .required("Buyer Name is required")
      .max(100, "Maximum 100 characters allowed"),

    total_amount: Yup.number()
      .typeError("Total Amount must be numeric")
      .required("Total Amount is required")
      .positive("Must be greater than 0"),

    finance_amount: Yup.number()
      .typeError("Finance Amount must be numeric")
      .required("Finance Amount is required")
      .positive("Must be greater than 0")
      .max(
        Yup.ref("total_amount"),
        "Finance amount cannot exceed total amount",
      ),

    financing_type: Yup.string().required("Financing Type is required"),

    // financing_tenure: Yup.string().required("Financing Tenure is required"),

    remarks: Yup.string().max(200, "Maximum 200 characters allowed").nullable(),
  });
