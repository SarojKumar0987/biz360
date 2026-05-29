import * as Yup from "yup";

export const financeDisburseFields = [
  {
    name: "utr_number",
    label: "UTR Number",
    type: "text",
    width: "full",
    keyboardType: "default",
    maxLength: 30,
  },
];

export const financeDisburseInitialValues = {
  utr_number: "",
};

export const buildFinanceDisburseValidationSchema = () =>
  Yup.object().shape({
    utr_number: Yup.string().required("UTR Number is required"),
  });
