import { ManualPaymentField } from "@/app/dashboard/sales-invoices/components/manualPaymentFields";
import * as Yup from "yup";

export const categoryInitialValues = {
  industry_id: "",
  category_name: "",
  description: "",
  icon_image: "",
  is_active: true,
  sort_order: "",
};

export const getCategoryFields = (
  industriesList: { label: string; value: any }[],
): ManualPaymentField[] => [
  {
    name: "industry_id",
    label: "Select Industry",
    type: "select",
    width: "medium",
    option: industriesList,
  },
  {
    name: "category_name",
    label: "Category Name",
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
    name: "icon_image",
    label: "Icon Image",
    type: "file",
    width: "medium",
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

export const buildCategoryValidationSchema = () =>
  Yup.object().shape({
    industry_id: Yup.string().required("Industry is required"),
    category_name: Yup.string()
      .required("Category name is required")
      .max(100, "Maximum 100 characters allowed"),
    description: Yup.string()
      .required("Description is required")
      .max(500, "Maximum 500 characters allowed"),
    icon_image: Yup.mixed().required("Icon image is required"),
    sort_order: Yup.number()
      .typeError("Sort order must be numeric")
      .integer("Sort order must be whole number")
      .positive("Sort order must be greater than 0")
      .required("Sort order is required"),
    is_active: Yup.boolean().required("Status is required"),
  });
