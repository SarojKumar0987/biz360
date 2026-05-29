import { ManualPaymentField } from "@/app/dashboard/sales-invoices/components/manualPaymentFields";
import * as Yup from "yup";
export const deliveryInitialValues = {
  delivery_type: "",
  transporter_name: "",
  transporter_gstin: "",
  vehicle_number: "",
  lr_number: "",
  tracking_number: "",
  dispatch_date: "",
  expected_delivery_date: "",
  distance_km: "",
  delivery_notes: "",
};

export const deliveryFields: ManualPaymentField[] = [
  {
    name: "delivery_type",
    label: "Delivery Type",
    type: "select",
    width: "medium",
    option: [
      { label: "OTC (In Hand)", value: "OTC" },
      { label: "Transporter", value: "TRANSPORTER" },
      { label: "Bus", value: "BUS" },
      { label: "Rail", value: "RAIL" },
      { label: "Courier", value: "COURIER" },
      { label: "Other", value: "OTHER" },
    ],
  },

  {
    name: "transporter_name",
    label: "Transporter Name",
    type: "text",
    width: "medium",
    keyboardType: "default",
    maxLength: 100,
    inputType: "alpha",
  },

  {
    name: "transporter_gstin",
    label: "Transporter GSTIN",
    type: "text",
    width: "medium",
    keyboardType: "default",
    maxLength: 15,
    inputType: "alphanumeric",
  },

  {
    name: "vehicle_number",
    label: "Vehicle Number",
    type: "text",
    width: "medium",
    keyboardType: "default",
    maxLength: 20,
    inputType: "alphanumeric",
  },

  {
    name: "lr_number",
    label: "LR Number",
    type: "text",
    width: "medium",
    keyboardType: "default",
    maxLength: 50,
    inputType: "alphanumeric",
  },

  {
    name: "tracking_number",
    label: "Tracking Number",
    type: "text",
    width: "medium",
    keyboardType: "default",
    maxLength: 50,
    inputType: "alphanumeric",
  },

  {
    name: "dispatch_date",
    label: "Dispatch Date",
    type: "date",
    width: "medium",
  },

  {
    name: "expected_delivery_date",
    label: "Expected Delivery Date",
    type: "date",
    width: "medium",
  },

  {
    name: "distance_km",
    label: "Distance (KM)",
    type: "number",
    width: "medium",
    keyboardType: "numeric",
    maxLength: 6,
    inputType: "numeric",
  },

  {
    name: "delivery_notes",
    label: "Delivery Notes",
    type: "textarea",
    width: "full",
    keyboardType: "default",
    maxLength: 500,
  },
];

export const buildDeliveryValidationSchema = () =>
  Yup.object().shape({
    delivery_type: Yup.string().required("Delivery type is required"),

    transporter_name: Yup.string().when("delivery_type", {
      is: (val: string) => ["TRANSPORTER", "COURIER"].includes(val),
      then: (schema) => schema.required("Transporter name is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

    transporter_gstin: Yup.string()
      .length(15, "GSTIN must be 15 characters")
      .nullable(),

    vehicle_number: Yup.string().when("delivery_type", {
      is: (val: string) => ["TRANSPORTER", "OTC"].includes(val),
      then: (schema) => schema.required("Vehicle number is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

    lr_number: Yup.string().when("delivery_type", {
      is: "TRANSPORTER",
      then: (schema) => schema.required("LR number is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

    tracking_number: Yup.string().when("delivery_type", {
      is: "COURIER",
      then: (schema) => schema.required("Tracking number is required"),
      otherwise: (schema) => schema.notRequired(),
    }),

    dispatch_date: Yup.date().required("Dispatch date is required"),

    expected_delivery_date: Yup.date()
      .min(
        Yup.ref("dispatch_date"),
        "Expected date must be after dispatch date",
      )
      .nullable(),

    distance_km: Yup.number()
      .typeError("Distance must be numeric")
      .integer("Distance must be whole number")
      .positive("Distance must be greater than 0")
      .nullable(),

    delivery_notes: Yup.string().max(
      500,
      "Notes must be less than 500 characters",
    ),
  });
