interface QuotationPayloadParams {
  businessId: any;
  draftData: any;
  invoicePreferenceData: any;
  invoiceData: any[];
  summary: {
    subtotal: number | any;
    tax: number | any;
    total: number | any;
  };
}

interface PaymentTermParams {
  values: any;
  formatDateOnly: (date: any) => string | null;
}

// Base Quotation Payload
export const buildQuotationPayload = ({
  businessId,
  draftData,
  invoicePreferenceData,
  invoiceData,
  summary,
}: QuotationPayloadParams) => {
  return {
    business_id: businessId,
    quotation_id: draftData?.invoice_id,
    quotation_number: draftData?.invoice_number,
    customer_id:
      draftData?.customer_id || draftData?.customer?.customer_id,

    seller_info: {
      name: invoicePreferenceData?.business_name || "",
      gstin: invoicePreferenceData?.gstin || "",
      business_contact:
        invoicePreferenceData?.business_contact || "",
      address: invoicePreferenceData?.business_address || "",
    },

    buyer_info: draftData?.buyer_info,
    bank_details: invoicePreferenceData?.bank_details,
    place_of_supply: draftData?.place_of_supply,

    authorised_sign_details: {
      signatory_name:
        invoicePreferenceData?.signatory_name || "",
      signatory_sign:
        invoicePreferenceData?.signatory_sign_url || "",
    },

    subtotal: summary.subtotal,
    tax_amount: summary.tax,
    total_amount: summary.total,

    quotation_locked: 0,
    converted_purchase_order_id: null,
    cancelled_at: null,
    cancel_reason: null,

    quotation_source: draftData?.invoice_source || "PLATFORM",
    internal_note: draftData?.internal_note || "",

    quotation_items: invoiceData?.map((item: any) => ({
      inventory_id: item?.inventory_id,
      quantity: item?.quantity,
      unit_price: item?.unit_price,
      discount_type: item?.discount_type,
      discount_amount: item?.discount_amount,
      tax_type: item?.tax_type,
      igst_amount: item?.igst_amount || 0,
      cgst_amount: item?.cgst_amount || 0,
      sgst_amount: item?.sgst_amount || 0,
      total_amount: item?.total_amount,
    })),
  };
};

// Payment Term Builder
export const buildPaymentTerm = ({
  values,
  formatDateOnly,
}: PaymentTermParams) => {
  return {
    payment_type: values?.payment_type,
    payment_percentage: values?.payment_percentage || null,
    payment_amount: values?.payment_amount || null,
    credit_days: values?.credit_days || null,
    due_date: formatDateOnly(values?.due_date) || null,
    remarks: values?.remarks || null,
  };
};