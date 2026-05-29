import { useFormikContext } from "formik";
import { useEffect } from "react";

const DraftAutoFill = ({ invoiceDraftData }: any) => {
  const { setFieldValue } = useFormikContext<any>();

  const getFullAddress = (addr: any) => {
    if (!addr) return "";

    return [
      addr.address_line_1,
      // addr.address_line_2,
      addr.address_line_3,
      // addr.city,
      // addr.state,
      // addr.pincode,
    ]
      .filter(Boolean)
      .join(", ");
  };

  useEffect(() => {
    if (!invoiceDraftData?.buyer_info) return;

    const buyer = invoiceDraftData.buyer_info;
    const addr = buyer.address;

    const fullAddress = getFullAddress(addr);

    if (invoiceDraftData?.invoice_number) {
      setFieldValue("invoiceNumber", invoiceDraftData.invoice_number);
    }

    // address_id
    if (addr?.address_id) {
      setFieldValue("customerAddress", addr.address_id);
    }

    setFieldValue(
      "invoiceDate",
      invoiceDraftData?.invoice_date
        ? new Date(invoiceDraftData.invoice_date)
        : null,
    );

    setFieldValue(
      "dueDate",
      invoiceDraftData?.due_date ? new Date(invoiceDraftData.due_date) : null,
    );

    setFieldValue("preferredProgram", buyer.program_id || "");

    setFieldValue("customerName", buyer.customer_name || "");
    setFieldValue("customerGSTIN", buyer.gstin || "");
    setFieldValue("email", buyer.email || "");
    setFieldValue("phoneNumber", buyer.phone || "");

    setFieldValue("address", fullAddress);
    setFieldValue("landmark", addr?.address_line_2 || "");
    setFieldValue("city", addr?.city || "");
    setFieldValue("state", addr?.state || "");
    setFieldValue("pinCode", addr?.pincode || "");
  }, [invoiceDraftData]);

  return null;
};

export default DraftAutoFill;
