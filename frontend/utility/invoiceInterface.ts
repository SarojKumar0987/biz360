export interface InvoiceDraft {
  invoice_id: string;
  business_id: string;
  customer_id: string;
  program_id: string;
  invoice_number: string;
  program_reference_no: string;
  invoice_type: string;
  invoice_date: string;
  due_date: string;
  place_of_supply: string;
  credit_period_days: number;

  seller_info: SellerInfo;
  buyer_info: BuyerInfo;

  authorised_sign_details: string;
  invoice_meta_data: string;

  bank_details: BankDetails;

  subtotal: string;
  tax_amount: string;
  total_amount: string;

  allow_manual_payment: boolean;
  allow_partial_payment: boolean;
  current_status: string;

  financing_lender_id: string | null;
  financing_status: string | null;

  last_action_at: string;
  cancelled_at: string | null;
  cancel_reason: string | null;

  invoice_source: string;
  invoice_locked: boolean;
  payment_route: string;

  internal_note: string | null;
  paid_amount: string;
  payment_status: string;

  created_at: string;
  updated_at: string;

  items: any[];
  payment_terms: InvoicePaymentTerm[];
  lifecycles: InvoiceLifecycle[];
  customer: Customer;
}

export interface SellerInfo {
  gstin: string;
  address: string;
  contact: {
    email: string;
    phone: string;
  };
  business_id: string;
  business_name: string;
}

export interface BuyerInfo {
  email: string;
  gstin: string;
  phone: string;
  customer_name: string;
  address: BuyerAddress;
}

export interface BuyerAddress {
  city: string;
  state: string;
  country: string;
  pincode: string;
  address_id: string;
  address_type: string;
  address_line_1: string;
  address_line_2: string;
  address_line_3: string | null;
  created_at: string;
  updated_at: string;
  customer_id: string;
}

export interface BankDetails {
  ifsc: string;
  bank_name: string;
  account_number: string;
}

export interface InvoiceLifecycle {
  lifecycle_id: string;
  invoice_id: string;
  status_tag: string;
  action_by: string;
  action_by_id: string;
  remarks: string;
  metadata: {
    step: number;
    updated_via: string;
    invoice_number: string;
  };
  created_at: string;
  updated_at: string;
}

export interface Customer {
  customer_id: string;
  business_id: string;
  customer_name: string;
  gstin: string;
  email: string;
  phone: string;
  counterparty_flag: boolean;
  bharat_connect_b2b_id: string | null;
  easebuuzz_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvoiceDraftState {
  loading: boolean;
  status: boolean | null;
  message: string | null;
  invoice: InvoiceDraft | null;
  error: string | null;
}

export interface InvoicePaymentTerm {
  payment_term_id: string;
  payment_type: string;
  payment_percentage: string;
  payment_amount: string;
  credit_days: number;
  due_date: string;
  term_sequence: number;
  remarks: string;
}

const parseJSON = (data: any) => {
  try {
    return typeof data === "string" ? JSON.parse(data) : data;
  } catch {
    return {};
  }
};

export const transformQuotationToInvoice = (res: any): InvoiceDraft => {
  const quotation = res?.data?.quotation || {};

  const sellerInfo = quotation?.seller_inf;
  const buyerInfo = quotation?.buyer_info;
  const paymentTerms = quotation?.payment_terms || [];

  return {
    invoice_id: quotation.quotation_id,
    business_id: quotation.business_id,
    customer_id: quotation.customer_id,
    program_id: "",

    invoice_number: quotation.quotation_number,
    program_reference_no: "",

    invoice_type: "QUOTATION",
    invoice_date: quotation.quotation_date,
    due_date: quotation.valid_until,

    place_of_supply: quotation.place_of_supply,
    credit_period_days: 0,

    seller_info: {
      gstin: sellerInfo?.gstin || "",
      address: sellerInfo?.address || "",
      contact: {
        email: sellerInfo?.contact?.email || "",
        phone: sellerInfo?.contact?.phone || "",
      },
      business_id: sellerInfo?.business_id || "",
      business_name: sellerInfo?.business_name || "",
    },

    buyer_info: {
      email: buyerInfo?.email || "",
      gstin: buyerInfo?.gstin || "",
      phone: buyerInfo?.phone || "",
      customer_name: buyerInfo?.customer_name || "",
      address: buyerInfo?.address || {},
    },

    authorised_sign_details: quotation.authorised_sign_details,
    invoice_meta_data: quotation.quotation_meta_data,

    bank_details: quotation.bank_details || {
      ifsc: "",
      bank_name: "",
      account_number: "",
    },

    subtotal: quotation.subtotal,
    tax_amount: quotation.tax_amount,
    total_amount: quotation.total_amount,

    allow_manual_payment: false,
    allow_partial_payment: false,
    current_status: quotation.current_status,

    financing_lender_id: null,
    financing_status: null,

    last_action_at: quotation.last_action_at,
    cancelled_at: quotation.cancelled_at,
    cancel_reason: quotation.cancel_reason,

    invoice_source: quotation.quotation_source,
    invoice_locked: Boolean(quotation.quotation_locked),
    payment_route: "",

    internal_note: quotation.internal_note,
    paid_amount: "0",
    payment_status: "UNPAID",

    created_at: quotation.created_at,
    updated_at: quotation.updated_at,

    items: res?.data?.items || [],
    payment_terms: paymentTerms || [],
    lifecycles: [],

    customer: {
      customer_id: quotation.customer_id,
      business_id: quotation.business_id,
      customer_name: buyerInfo?.customer_name || "",
      gstin: buyerInfo?.gstin || "",
      email: buyerInfo?.email || "",
      phone: buyerInfo?.phone || "",
      counterparty_flag: false,
      bharat_connect_b2b_id: null,
      easebuuzz_id: null,
      created_at: "",
      updated_at: "",
    },
  };
};