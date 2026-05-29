// services/invoiceItemHandlers.ts
import { createpurchaseInvoiceItem } from "@/store/slices/createPurchaseInvoiceItemSlice";
import {
  createInvoiceItem,
  deleteInvoiceItem,
  getInvoiceItems,
  updateInvoiceItem,
} from "@/store/slices/invoiceItemsSlice";
import { getPurchaseOrderItems } from "@/store/slices/purchaseOrderSlice";
import {
  addQuotationItem,
  getQuotationItemsByQuotationId,
} from "@/store/slices/quotationSlice";
import { getbusinessId } from "@/utility/siteConfig";

// ================= GET ITEMS =================
export const handleGetItemsService = async (
  type: any,
  dispatch: any,
  invoiceId: string | any,
  loadingValueChange: (v: boolean) => void,
  setInvoiceData: (d: any[]) => void,
  setApiErrorMessage: (msg: string) => void,
) => {
  try {
    const businessId = await getbusinessId() as any;
    loadingValueChange(true);
    let res: any;
    if (type === "quotation" || type === "bids") {
      res = await dispatch(getQuotationItemsByQuotationId(invoiceId as any));
    } else if (type === "purchase-order") {
      res = await dispatch(getPurchaseOrderItems(invoiceId as any));
    } else {
      res = await dispatch(getInvoiceItems({ invoiceId, type, businessId }));
    }

    if (res.meta.requestStatus === "fulfilled") {
      if (res.payload?.status) {
        setInvoiceData(res.payload?.data.items || []);
      } else {
        setApiErrorMessage(res.payload?.message || "Failed to get item");
      }
    } else {
      setApiErrorMessage(res?.payload || "Failed to get item");
    }
  } catch (err: any) {
    setApiErrorMessage(err?.message || "Failed to get item");
  } finally {
    loadingValueChange(false);
  }
};

export const buildItemPayload = (data: any) => ({
  item: {
    ...(data.purchase_invoice_item_id && {
      purchase_invoice_item_id: data.purchase_invoice_item_id,
    }),
    item_name: data.item_name,
    hsn_code: data.hsn_code,
    sku_item: data.sku_item,
    quantity: data.quantity,
    unit_price: data.unit_price,
    discount_type: data.discount_type,
    discount_amount: data.discount_amount,
    tax_type: data.tax_type,
    igst_amount: data.igst_amount,
    cgst_amount: data.cgst_amount,
    sgst_amount: data.sgst_amount,
    igst_rate: data.igst_rate,
    cgst_rate: data.cgst_rate,
    sgst_rate: data.sgst_rate,
    unit_of_measure: data.unit_of_measure,
    total_amount: data.total_amount,
  },
});

// ================= CREATE =================
export const handleCreateItemService = async (
  type: any,
  dispatch: any,
  invoiceId: string,
  payload: any,
  resetForm: () => void,
  loadingValueChange: (v: boolean) => void,
  handleGetItems: () => void,
  setApiErrorMessage: (msg: string) => void,
  setOpen: (open: boolean) => void,
) => {
  try {
    loadingValueChange(true);
    const business_id = await getbusinessId() as any;
    let res: any;
    if (type === "purchase") {
      const obj = buildItemPayload(payload);
      res = await dispatch(
        createpurchaseInvoiceItem({ invoiceId, payload: obj }),
      );
    } else if (type === "quotation" || type === "bids") {
      const quotation_id = invoiceId;
      const obj = {
        ...payload,
        business_id,
        quotation_id,
      };
      res = await dispatch(addQuotationItem(obj as any));
    } else {
      res = await dispatch(createInvoiceItem({ invoiceId, business_id, payload }));
    }

    if (res.meta.requestStatus === "fulfilled") {
      if (res.payload?.status) {
        handleGetItems();
        setApiErrorMessage(res.payload?.message || "Created item successfully");
        resetForm();
        setOpen(false);
      } else {
        setApiErrorMessage(res.payload?.message || "Failed to create item");
      }
    } else {
      setApiErrorMessage(res?.payload || "Failed to create item");
    }
  } catch (err: any) {
    setApiErrorMessage(err?.message || "Failed to create item");
  } finally {
    loadingValueChange(false);
  }
};

// ================= UPDATE =================
export const handleUpdateItemService = async (
  dispatch: any,
  invoiceItemId: string,
  payload: any,
  resetForm: () => void,
  loadingValueChange: (v: boolean) => void,
  handleGetItems: () => void,
  setApiErrorMessage: (msg: string) => void,
  setInvoiceItemId: (id: number | null) => void,
  setOpen: (open: boolean) => void,
) => {
  try {
    loadingValueChange(true);

    const res = await dispatch(updateInvoiceItem({ invoiceItemId, payload }));

    if (res.meta.requestStatus === "fulfilled") {
      if (res.payload?.status) {
        handleGetItems();
        setInvoiceItemId(null);
        resetForm();
        setOpen(false);
        setApiErrorMessage(res.payload?.message || "Updated item successfully");
      } else {
        setApiErrorMessage(res.payload?.message || "Failed to update item");
      }
    } else {
      setApiErrorMessage(res?.payload || "Failed to update item");
    }
  } catch (err: any) {
    setApiErrorMessage(err?.message || "Failed to update item");
  } finally {
    loadingValueChange(false);
  }
};

// ================= DELETE =================
export const handleDeleteItemService = async (
  dispatch: any,
  invoiceItemId: string,
  loadingValueChange: (v: boolean) => void,
  handleGetItems: () => void,
  setApiErrorMessage: (msg: string) => void,
) => {
  try {
    loadingValueChange(true);
    const res = await dispatch(deleteInvoiceItem({ invoiceItemId }));

    if (res.meta.requestStatus === "fulfilled") {
      if (res.payload?.status) {
        handleGetItems();
        setApiErrorMessage(res.payload?.message || "Deleted item successfully");
      } else {
        setApiErrorMessage(res.payload?.message || "Failed to delete item");
      }
    } else {
      setApiErrorMessage(res?.payload || "Failed to delete item");
    }
  } catch (err: any) {
    setApiErrorMessage(err || "Failed to delete item");
  } finally {
    loadingValueChange(false);
  }
};
