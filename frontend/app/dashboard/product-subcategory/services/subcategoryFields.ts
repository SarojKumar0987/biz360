import { ManualPaymentField } from "@/app/dashboard/sales-invoices/components/manualPaymentFields";
import * as Yup from "yup";

export const subcategoryInitialValues = {
  industry_id: "",
  category_id: "",
  subcategory_name: "",
  description: "",
  icon_image: "",
  is_active: true,
  sort_order: "",
};

export const getSubcategoryFields = (
  industriesList: { label: string; value: any }[],
  categoriesList: { label: string; value: any }[]
): ManualPaymentField[] => [
  {
    name: "industry_id",
    label: "Select Industry",
    type: "select",
    width: "medium",
    option: industriesList,
  },
  {
    name: "category_id",
    label: "Select Category",
    type: "select",
    width: "medium",
    option: categoriesList,
  },
  {
    name: "subcategory_name",
    label: "Subcategory Name",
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
    name: "icon_image",
    label: "Icon Image",
    type: "file",
    width: "medium",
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

export const buildSubcategoryValidationSchema = () =>
  Yup.object().shape({
    industry_id: Yup.string().required("Industry is required"),
    category_id: Yup.string().required("Category is required"),
    subcategory_name: Yup.string()
      .required("Subcategory name is required")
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
