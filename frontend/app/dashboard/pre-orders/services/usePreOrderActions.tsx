import { useAppAlert } from "@/app/context/AlertContext";
import {
    acceptPreOrder,
    convertToInvoice,
    rejectPreOrder,
} from "@/store/slices/preOrderSlice";

import { getbusinessId } from "@/utility/siteConfig";
import { useState } from "react";
import { useDispatch } from "react-redux";

type PreOrderActionType =
    | "accept"
    | "reject"
    | "convertToInvoice";

export const usePreOrderAction = () => {

    const { showAlert } = useAppAlert();

    const dispatch = useDispatch<any>();

    const [loading, setLoading] = useState(false);

    const preOrderRequestSubmit = async (
        selectedAction: PreOrderActionType,
        draftData?: any,
        onSuccess?: () => void
    ) => {
        setLoading(true);

        try {
            let res: any = null;
            const businessId = await getbusinessId();

            const preOrderId =
                draftData?.purchase_order_id;

            switch (selectedAction) {

                /*
                |--------------------------------------------------------------------------
                | ACCEPT
                |--------------------------------------------------------------------------
                */
                case "accept": {

                    const payload = {
                        seller_business_id: businessId,
                    };

                    res = await dispatch(
                        acceptPreOrder({
                            preOrderId,
                            payload,
                        })
                    ).unwrap();

                    break;
                }

                /*
                |--------------------------------------------------------------------------
                | REJECT
                |--------------------------------------------------------------------------
                */
                case "reject": {

                    const payload = {
                        seller_business_id: businessId,
                        reason:
                            draftData?.reason || "",
                    };

                    res = await dispatch(
                        rejectPreOrder({
                            preOrderId,
                            payload,
                        })
                    ).unwrap();

                    break;
                }

                /*
                |--------------------------------------------------------------------------
                | CONVERT TO INVOICE
                |--------------------------------------------------------------------------
                */
                case "convertToInvoice": {

                    const payload = {
                        seller_business_id: businessId,
                        reason:
                            draftData?.reason || "",
                    };

                    res = await dispatch(
                        convertToInvoice({
                            preOrderId,
                            payload,
                        })
                    ).unwrap();

                    break;
                }

                default:
                    throw new Error(
                        `${selectedAction} not implemented yet.`
                    );
            }

            /*
            |--------------------------------------------------------------------------
            | SUCCESS
            |--------------------------------------------------------------------------
            */
            showAlert({
                type: "success",
                message:
                    res?.message ||
                    "Action completed successfully",
            });

            onSuccess?.();

        } catch (error: any) {

            /*
            |--------------------------------------------------------------------------
            | ERROR
            |--------------------------------------------------------------------------
            */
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
        preOrderRequestSubmit,
        loading,
    };
};