export const applyTaxBasedOnState = (
  val: any,
  setFieldValue: any,
  draftData: any,
) => {
  const sellerStateCode = draftData?.seller_info?.gstin?.substring(0, 2);

  const buyerStateCode = draftData?.buyer_info?.gstin?.substring(0, 2);

  const isIntraState = sellerStateCode === buyerStateCode;

  if (isIntraState) {
    const half = (parseFloat(val) / 2).toString();

    setFieldValue("cgst_rate", half);
    setFieldValue("sgst_rate", half);
    setFieldValue("igst_rate", "0");
    setFieldValue("tax_type", "CGST_SGST"); // or CGST_SGST
  } else {
    setFieldValue("cgst_rate", "0");
    setFieldValue("sgst_rate", "0");
    setFieldValue("igst_rate", val);
    setFieldValue("tax_type", "IGST"); // IGST
  }
};
