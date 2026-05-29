import { useAppAlert } from "@/app/context/AlertContext";
import { useDispatch } from "react-redux";
import { getbusinessId } from "@/utility/siteConfig";
import {
    negotiateBid,
    acceptBid,
    rejectBid,
} from "@/store/slices/bidSlice";
import { useState } from "react";

export const useBidActions = () => {
    const dispatch = useDispatch<any>();
    const { showAlert } = useAppAlert();
    const [remarksModalVisible, setRemarksModalVisible] = useState<boolean>(false);
    const [pendingAction, setPendingAction] = useState<{
        id: string;
        selectedAction: "accept" | "reject" | "negotiate";
        items?: any;
    } | null>(null);

    const getNegotiatePayload = (
        id: string,
        businessId: string,
        items: any[],
        remarks: string
    ) => ({
        quotation_id: id,
        buyer_business_id: businessId,
        action: "NEGOTIATE",
        remarks,
        update_requested_items: items.map((item: any) => ({
            quotation_linked_item_id: item.quotation_item_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
        })),
    });

    const getCommonPayload = (
        id: string,
        businessId: string,
        remarks: string
    ) => ({
        quotation_id: id,
        buyer_business_id: businessId,
        remarks,
    });

    const bidsRequestSubmit = async ({
        id,
        selectedAction,
        items = [],
    }: {
        id: string;
        selectedAction: "negotiate" | "accept" | "reject";
        items?: any[];
    }) => {
        setPendingAction({ id, selectedAction, items });
        setRemarksModalVisible(true);

    };

    const handleRemarksSubmit = async (remarks: string) => {
        if (!pendingAction) return;

        const { id, selectedAction, items } = pendingAction;
        const businessId = (await getbusinessId()) as string;

        if (!remarks.trim()) {
            showAlert({
                type: "error",
                message: "Please enter remarks to proceed",
            });
            return;
        }

        const actionMap: any = {
            negotiate: () =>
                dispatch(
                    negotiateBid(
                        getNegotiatePayload(id, businessId, items, remarks)
                    )
                ),

            accept: () =>
                dispatch(
                    acceptBid(
                        getCommonPayload(id, businessId, remarks)
                    )
                ),

            reject: () =>
                dispatch(
                    rejectBid(
                        getCommonPayload(id, businessId, remarks)
                    )
                ),
        };

        try {
            if (!actionMap[selectedAction]) {
                throw new Error("Invalid action");
            }

            const res: any = await actionMap[selectedAction]().unwrap();

            showAlert({
                type: "success",
                message: res?.message || `${selectedAction} successful`,
            });

            //  cleanup
            setRemarksModalVisible(false);
            setPendingAction(null);

            return res;
        } catch (error: any) {
            showAlert({
                type: "error",
                message: error?.message || "Something went wrong",
            });
            setRemarksModalVisible(false);
            setPendingAction(null);
        }
    };

    return {
        bidsRequestSubmit,
        remarksModalVisible,
        setRemarksModalVisible,
        handleRemarksSubmit,
    };
};