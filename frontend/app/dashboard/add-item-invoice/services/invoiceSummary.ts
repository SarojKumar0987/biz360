export const calculateInvoiceSummary = (invoiceData: any[]) => {
  return invoiceData.reduce(
    (acc, item) => {
      const unitPrice = Number(item.unit_price || 0);
      const quantity = Number(item.quantity || 0);

      const lineSubtotal = unitPrice * quantity;
      acc.subtotal += lineSubtotal;

      let discountValue = 0;

      if (item.discount_type === "Percentage") {
        discountValue =
          (lineSubtotal * Number(item.discount_amount || 0)) / 100;
      } else {
        discountValue = Number(item.discount_amount || 0);
      }

      // safety
      discountValue = Math.min(discountValue, lineSubtotal);

      acc.discount += +discountValue.toFixed(2);

      acc.tax +=
        Number(item.igst_amount || 0) +
        Number(item.cgst_amount || 0) +
        Number(item.sgst_amount || 0);

      acc.gstRate +=
        Number(item.inventory?.igst_rate || 0) +
        Number(item.inventory?.cgst_rate || 0) +
        Number(item.inventory?.sgst_rate || 0);

      acc.total += Number(item.total_amount || 0);

      return acc;
    },
    { subtotal: 0, tax: 0, discount: 0, total: 0, gstRate: 0 },
  );
};

export const calculateRoundOff = (total: number) => {
  const roundedTotal = Math.round(total);
  const roundOff = +(roundedTotal - total).toFixed(2);

  return {
    roundedTotal,
    roundOff,
    grandTotal: roundedTotal,
  };
};
