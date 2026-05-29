import { useEffect } from "react";
import { calculateInvoiceAmounts } from "../../services/invoiceItemCalculator";

export interface InvoiceItemCalculatorProps {
  values: {
    unit_price?: number | string;
    quantity?: number | string;
    discount_amount?: number | string;
    discount_type?: "Percentage" | "Amount";
    igst_rate?: number | string;
    cgst_rate?: number | string;
    sgst_rate?: number | string;
  };
  setFieldValue: (field: string, value: any, shouldValidate?: boolean) => void;
}

export const InvoiceItemAutoCalculator: React.FC<
  InvoiceItemCalculatorProps
> = ({ values, setFieldValue }) => {
  useEffect(() => {
    const calculated = calculateInvoiceAmounts(values);

    setFieldValue("taxable_value", calculated.taxable_value, false);
    setFieldValue("tax_amount", calculated.tax_amount, false);
    setFieldValue("total_amount", calculated.total_amount, false);
  }, [
    values.unit_price,
    values.quantity,
    values.discount_amount,
    values.discount_type,
    values.igst_rate,
    values.cgst_rate,
    values.sgst_rate,
  ]);

  return null; // UI nahi
};
