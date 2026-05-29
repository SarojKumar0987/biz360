// create invoice
export interface CreateInvoicePayload {
  invoice_number: string;
  invoice_date: string; // YYYY-MM-DD
  due_date: string; // YYYY-MM-DD
  credit_period: number;
  program_id: string;
  business_id: string;
  customer_data: {
    gstin: string;
    customer_name: string;
    email: string;
    phone: string;
    b2b_id?: string;
  };
  address: {
    address_line_1: string;
    address_line_2?: string;
    address_line_3?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
}
