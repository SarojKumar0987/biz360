export const calculateRowAmounts = (row: any) => {
  const unitPrice = Number(row.unit_price || row.inventory?.unit_price || 0);
  const qty = Number(row.quantity || 0);

  const baseAmount = unitPrice * qty;

  const discountInput = Number(row.discount_amount || 0);
  const discountText = `${discountInput} - ${row.discount_type == "Percentage" ? "%" : "Flat"}`;
  const discountValue =
    row.discount_type === "Percentage"
      ? (baseAmount * discountInput) / 100
      : discountInput;

  const taxableAmount = baseAmount - discountValue;
  const discountAmount = baseAmount - taxableAmount;

  const igstRate = Number(row.inventory?.igst_rate || 0);
  const cgstRate = Number(row.inventory?.cgst_rate || 0);
  const sgstRate = Number(row.inventory?.sgst_rate || 0);

  const igst = (taxableAmount * igstRate) / 100;
  const cgst = (taxableAmount * cgstRate) / 100;
  const sgst = (taxableAmount * sgstRate) / 100;
  const getRateText =
    igstRate > 0 ? `${igstRate}%` : `${cgstRate}% , ${sgstRate}% `;
  const taxRateText = `${row.tax_type} [${getRateText}]`;

  // const total = taxableAmount + igst + cgst + sgst;

  return {
    baseAmount,
    discountText,
    discountAmount,
    taxableAmount,

    taxRateText,
    taxAmount: igst + cgst + sgst,
  };
};
