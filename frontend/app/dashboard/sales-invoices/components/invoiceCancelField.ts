import * as Yup from "yup";
import { ManualPaymentField } from "./manualPaymentFields";

export const invoiceCancelFields: ManualPaymentField[] = [
  {
    name: "remarks",
    label: "Remarks",
    type: "textarea",
    width: "full",
    keyboardType: "default",
    maxLength: 200,
  },
];

export const invoiceCancelInitialValues = {
  remarks: "",
};

export const buildCancelValidationSchema = () =>
  Yup.object().shape({
    // requested_amount: Yup.number()
    //   .typeError("Amount must be numeric")
    //   .required("Requested Amount is required")
    //   .positive("Must be greater than 0"),

    remarks: Yup.string().required("Remarks is required"),
  });
