import { ManualPaymentField } from "@/app/dashboard/sales-invoices/components/manualPaymentFields";
import * as Yup from "yup";

export const industryInitialValues = {
  industry_name: "",
  description: "",
  icon: "",
  banner_image: "",
  is_active: true,
  sort_order: "",
};

export const industryFields: ManualPaymentField[] = [
  {
    name: "industry_name",
    label: "Industry Name",
    type: "text",
    width: "medium",
    keyboardType: "default",
    maxLength: 100,
    inputType: "alpha",
  },

  {
    name: "sort_order",
    label: "Sort Order",
    type: "number",
    width: "medium",
    keyboardType: "numeric",
    maxLength: 5,
    inputType: "numeric",
  },

  {
    name: "icon",
    label: "Icon",
    type: "file",
    width: "medium",
    // keyboardType: "default",
    // maxLength: 255,
    // inputType: "alphanumeric",
  },

  {
    name: "banner_image",
    label: "Banner Image",
    type: "file",
    width: "medium",
    // keyboardType: "default",
    // maxLength: 255,
    // inputType: "alphanumeric",
  },
  {
    name: "is_active",
    label: "Status",
    type: "select",
    width: "medium",
    option: [
      { label: "Active", value: true },
      { label: "Inactive", value: false },
    ],
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    width: "full",
    keyboardType: "default",
    maxLength: 500,
  },
];

export const buildIndustryValidationSchema = () =>
  Yup.object().shape({
    industry_name: Yup.string()
      .required("Industry name is required")
      .max(100, "Maximum 100 characters allowed"),

    description: Yup.string()
      .required("Description is required")
      .max(500, "Maximum 500 characters allowed"),

    icon: Yup.mixed().required("Icon is required"),

    banner_image: Yup.mixed().required("Banner image is required"),

    sort_order: Yup.number()
      .typeError("Sort order must be numeric")
      .integer("Sort order must be whole number")
      .positive("Sort order must be greater than 0")
      .required("Sort order is required"),

    is_active: Yup.boolean().required("Status is required"),
  });
