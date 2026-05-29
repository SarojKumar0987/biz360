import { clearPrograms, getPrograms } from "@/store/slices/getProgramsSlice";
import { clearCustomerData } from "@/store/slices/searchCustomerSlice";
import React from "react";

export const formatAddress = (addr: any = {}) =>
  [addr.address_line_1, addr.address_line_2].filter(Boolean).join(", ");

export const mapNewCustomer = (item: any = {}, values: any) => {
  const addr = item.addresses?.[0] || {};
  Object.assign(values, {
    customerName: item.customer_name || item.legal_name || "",
    customerGSTIN: item.gstin || "",
    b2bID: item.bharat_connect_b2b_id || "",
    email: item.email || "",
    phoneNumber: item.mobile || item.phone || "",
    address: formatAddress(addr),
    landmark: addr.address_line_2 || "",
    pinCode: addr.pincode || "",
    city: addr.city || "",
    state: addr.state || "",
  });
};

export const mapExistingCustomer = (
  item: any = {},
  values: any,
  type: string,
) => {
  if (type === "purchase") {
    const gstin = item?.gstin || item?.["gstin"]?.trim() || "";
    const addr =
      typeof item.address === "string"
        ? JSON.parse(item.address || "{}")
        : item.address || {};
    Object.assign(values, {
      customerName: item.business_name || "",
      customerGSTIN: gstin,
      address: formatAddress(addr) || "",
      landmark: addr.address_line_2 || "",
      phoneNumber: item.contact.phone || "",
      email: item.contact.email || "",
      city: addr.city || "",
      state: addr.state || "",
      pinCode: addr.pin_code || "",
    });
  } else {
    const addr = item.addresses?.[0] || {};
    Object.assign(values, {
      customerName: item.customer_name || "",
      customerGSTIN: item.gstin || "",
      phoneNumber: item.phone || "",
      email: item.email || "",
      address: formatAddress(addr),
      landmark: addr.address_line_2 || "",
      city: addr.city || "",
      state: addr.state || "",
      pinCode: addr.pincode || "",
    });
  }
};

export const clearCustomerForm = (setFieldValue: any, dispatch: any) => {
  dispatch(clearCustomerData());

  [
    "gstinSearch",
    "customerName",
    "customerGSTIN",
    "b2bID",
    "address",
    "landmark",
    "pinCode",
    "city",
    "email",
    "phoneNumber",
    "state",
  ].forEach((f) => setFieldValue(f, ""));
};

export const buildInvoicePayload = (values: any, invPrefData: any) => ({
  preference_id: invPrefData?.invoice_preference?.invoice_preference_id || "",
  invoice_number: values.invoiceNumber,
  invoice_date: values.invoiceDate,
  due_date: values.dueDate,
  credit_period: invPrefData?.invoice_preference?.credit_period || 0,
  program_id: values.preferredProgram,
  customer_data: {
    gstin: values.customerGSTIN,
    customer_name: values.customerName,
    email: values.email,
    phone: values.phoneNumber,
    b2b_id: values.b2bID,
  },
  address: {
    address_line_1: values.address,
    address_line_2: values.landmark,
    city: values.city,
    state: values.state,
    pincode: values.pinCode,
    country: "India",
  },
});

export const useInvoiceInit = (dispatch: any) => {
  React.useEffect(() => {
    dispatch(getPrograms());
    return () => {
      dispatch(clearPrograms());
    };
  }, [dispatch]);
};
