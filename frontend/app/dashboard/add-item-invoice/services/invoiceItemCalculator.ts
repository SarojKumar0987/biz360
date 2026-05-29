export const calculateInvoiceAmounts = (values: any) => {
  const unitPrice = Number(values.unit_price) || 0;
  const quantity = Number(values.quantity) || 0;

  const baseAmount = unitPrice * quantity;

  // ----- Discount -----
  const discountValue = Number(values.discount_amount) || 0;
  let discount = 0;

  if (values.discount_type === "Amount") {
    discount = discountValue;
  } else {
    discount = (baseAmount * discountValue) / 100;
  }

  const taxable_value = Math.max(baseAmount - discount, 0);

  // ----- Tax -----
  const igst = Number(values.igst_rate) || 0;
  const cgst = Number(values.cgst_rate) || 0;
  const sgst = Number(values.sgst_rate) || 0;

  const taxRate = igst > 0 ? igst : cgst + sgst;

  const tax_amount = (taxable_value * taxRate) / 100;
  const total_amount = taxable_value + tax_amount;

  return {
    taxable_value: taxable_value.toFixed(2),
    tax_amount: tax_amount.toFixed(2),
    total_amount: total_amount.toFixed(2),
  };
};
