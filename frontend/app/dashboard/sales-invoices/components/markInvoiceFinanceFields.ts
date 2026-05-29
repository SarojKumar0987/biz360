import * as Yup from "yup";
import { ManualPaymentField } from "./manualPaymentFields";
export const markInvoiceFinanceInitialValues = {
  lender_name: "",
  finance_amount: "",
  // financed_date: "",
  collection_bank_name: "",
  collection_ifsc: "",
  collection_bank_account: "",
  // repayment_due_date: "",
  // repayment_amount: "",
  // any_charges: "",
  loan_reference_no: "",
  remarks: "",
  interest_rate: "",
  financing_tenure: "",
};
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

export const getMarkInvoiceFinanceFields = (
  loginSource?: string,
  lendersList?: any[],
): ManualPaymentField[] => [
  {
    name: "lender_name",
    label: "Lender Name",
    type: loginSource === "admin_login" ? "select" : "text",
    width: "medium",
    maxLength: 120,
    option:
      loginSource === "admin_login"
        ? (lendersList ?? []).map((item: any) => ({
            label: item.lender_name,
            value: item.lender_id,
          }))
        : [],
  },
  {
    name: "finance_amount",
    label: "Financed Amount",
    type: "number",
    width: "medium",
    keyboardType: "decimal-pad",
    disabled: loginSource === "admin_login",
  },
  // {
  //   name: "financed_date",
  //   label: "Financed Date",
  //   type: "date",
  //   width: "medium",
  // },
  {
    name: "collection_bank_name",
    label: "Collection Bank Name",
    type: "text",
    width: "medium",
    disabled: loginSource === "admin_login",
  },
  {
    name: "collection_ifsc",
    label: "Collection IFSC",
    type: "text",
    width: "medium",
    disabled: loginSource === "admin_login",
  },
  {
    name: "collection_bank_account",
    label: "Collection Bank Account",
    type: "text",
    width: "medium",
    disabled: loginSource === "admin_login",
  },
  // {
  //   name: "repayment_due_date",
  //   label: "Repayment Due Date",
  //   type: "date",
  //   width: "medium",
  // },
  // {
  //   name: "repayment_amount",
  //   label: "Repayment Amount",
  //   type: "number",
  //   width: "medium",
  //   keyboardType: "decimal-pad",
  // },
  // {
  //   name: "any_charges",
  //   label: "Any Charges (Optional)",
  //   type: "number",
  //   width: "medium",
  // },
  {
    name: "interest_rate",
    label: "Interest Rate",
    type: "number",
    width: "medium",
    keyboardType: "decimal-pad",
  },
  {
    name: "financing_tenure",
    label: "Financing Tenure",
    type: "select",
    width: "medium",
    option: generateDayOptions(),
    disabled: false,
  },
  {
    name: "loan_reference_no",
    label: "Loan Id / Reference No",
    type: "text",
    width: "medium",
  },
  {
    name: "remarks",
    label: "Remarks If Any",
    type: "textarea",
    width: "full",
    maxLength: 300,
  },
];

export const buildMarkInvoiceFinanceValidationSchema = () =>
  Yup.object().shape({
    lender_name: Yup.string().required("Lender Name is required"),

    finance_amount: Yup.number()
      .typeError("Financed Amount must be numeric")
      .required("Financed Amount is required")
      .positive("Must be greater than 0"),

    // financed_date: Yup.date().required("Financed Date is required"),

    collection_bank_name: Yup.string().required(
      "Collection Bank Name is required",
    ),

    collection_ifsc: Yup.string()
      .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code")
      .required("IFSC is required"),

    collection_bank_account: Yup.string().required("Bank Account is required"),

    // repayment_due_date: Yup.date().required("Repayment Due Date is required"),

    // repayment_amount: Yup.number()
    //   .typeError("Repayment Amount must be numeric")
    //   .required("Repayment Amount is required")
    //   .positive(),

    // any_charges: Yup.number().nullable(),

    loan_reference_no: Yup.string().required(
      "Loan Reference Number is required",
    ),

    remarks: Yup.string().max(300),
  });
