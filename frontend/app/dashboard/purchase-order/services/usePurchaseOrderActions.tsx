import { useAppAlert } from "@/app/context/AlertContext";
import { getPurchaseOrderById } from "@/store/slices/getInvoiceDraftSlice";
import { publishPurchaseOrder, reopenPurchaseOrder, saveDraftPurchaseOrder, sendToSellerPurchaseOrder } from "@/store/slices/purchaseOrderSlice";
import { getbusinessId } from "@/utility/siteConfig";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { usePurchaseOrders } from "./usePurchaseOrders";

type PurchaseOrderActionType =
    | "publishPurchaseOrder"
    | "savePurchaseOrderToDraft"
    | "reopen"
    | "sentToSeller"
    | "download";

export const usePurchaseOrderAction = () => {
    const { showAlert } = useAppAlert();
    const dispatch = useDispatch<any>();
    const [loading, setLoading] = useState(false);
    const { handlePurchaseOrderDownload } = usePurchaseOrders();

    const getPurchaseOrderPayload = (
        draftData: any,
        currentStatus: "PUBLISHED" | "DRAFT"
    ) => ({
        purchase_order_id: draftData?.purchase_order_id,
        buyer_business_id: draftData?.buyer_business_id,
        seller_business_id: draftData?.seller_business_id,
        purchase_order_number: draftData?.purchase_order_number,
        quotation_id: draftData?.quotation_id,
        order_date: draftData?.order_date,
        place_of_supply: draftData?.place_of_supply,
        internal_note: draftData?.internal_note,

        subtotal: Number(draftData?.subtotal),
        tax_amount: Number(draftData?.tax_amount),
        total_amount: Number(draftData?.total_amount),

        seller_info: draftData?.seller_info,
        buyer_info: draftData?.buyer_info,

        payment_terms: draftData?.payment_terms?.[0]
            ? {
                payment_term_id:
                    draftData?.payment_terms?.[0]?.payment_term_id,
                payment_type:
                    draftData?.payment_terms?.[0]?.payment_type,
                payment_percentage:
                    Number(
                        draftData?.payment_terms?.[0]
                            ?.payment_percentage
                    ) || 0,
                payment_amount:
                    Number(
                        draftData?.payment_terms?.[0]
                            ?.payment_amount
                    ) || 0,
                credit_days:
                    draftData?.payment_terms?.[0]?.credit_days,
                due_date: draftData?.payment_terms?.[0]?.due_date,
                term_sequence:
                    draftData?.payment_terms?.[0]?.term_sequence,
                remarks: draftData?.payment_terms?.[0]?.remarks,
            }
            : null,

        purchase_order_items:
            draftData?.items?.map((item: any) => ({
                inventory_id: item?.inventory_id,
                quantity: Number(item?.quantity),
                unit_price: Number(item?.unit_price),

                discount_type: item?.discount_type,
                discount_amount:
                    Number(item?.discount_amount) || 0,

                tax_type: item?.tax_type,

                igst_amount: Number(item?.igst_amount) || 0,
                cgst_amount: Number(item?.cgst_amount) || 0,
                sgst_amount: Number(item?.sgst_amount) || 0,

                total_amount: Number(item?.total_amount),
            })) || [],

        current_status: currentStatus,
    });

    const purchaseOrderRequestSubmit = async (
        selectedAction: PurchaseOrderActionType,
        draftData?: any,
        onSuccess?: () => void
    ) => {
        setLoading(true);

        try {
            let res: any = null;
            const businessId = await getbusinessId();

            switch (selectedAction) {
                case "publishPurchaseOrder": {
                    const payload = getPurchaseOrderPayload(
                        draftData,
                        "PUBLISHED"
                    );

                    res = await dispatch(
                        publishPurchaseOrder({ payload })
                    ).unwrap();

                    break;
                }

                case "savePurchaseOrderToDraft": {
                    const payload = getPurchaseOrderPayload(
                        draftData,
                        "DRAFT"
                    );

                    res = await dispatch(
                        saveDraftPurchaseOrder({ payload })
                    ).unwrap();

                    break;
                }

                case "reopen": {
                    const purchaseOrderId = draftData?.purchase_order_id;
                    const payload = {
                        business_id: businessId
                    };
                    res = await dispatch(
                        reopenPurchaseOrder({ purchaseOrderId, payload })
                    ).unwrap();
                    break;
                }

                case "sentToSeller": {
                    const purchaseOrderId = draftData?.purchase_order_id;
                    const payload = {
                        buyer_business_id: businessId
                    };
                    res = await dispatch(
                        sendToSellerPurchaseOrder({ purchaseOrderId, payload })
                    ).unwrap();
                    break;
                }

                case "download": {
                    const purchaseOrderId = draftData?.purchase_order_id;
                    await handlePurchaseOrderDownload(purchaseOrderId);
                    return;
                }

                default:
                    throw new Error(
                        `${selectedAction} Not implemented yet.`
                    );
            }

            showAlert({
                type: "success",
                message:
                    res?.message ||
                    (selectedAction === "publishPurchaseOrder"
                        ? "Purchase Order published successfully"
                        : "Purchase Order saved to draft successfully"),
            });

            onSuccess?.();
        } catch (error: any) {
            showAlert({
                type: "error",
                message:
                    error?.message ||
                    error?.error ||
                    "Something went wrong",
            });
        } finally {
            setLoading(false);
        }
    };

    return {
        purchaseOrderRequestSubmit,
        loading,
    };
};