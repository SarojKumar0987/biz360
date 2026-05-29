import { authApi } from "@/utility/axiosConfig";
import siteConfig, { getbusinessId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* ================= PARAMS ================= */

export interface GetPurchaseOrdersParams {
    page?: number;
    per_page?: number;
    search?: string;
    status?: string;
}

/* ================= GET PURCHASE ORDERS ================= */

export const getPurchaseOrders = createAsyncThunk<
    any,
    GetPurchaseOrdersParams | undefined,
    { rejectValue: any }
>(
    "purchaseOrder/getPurchaseOrders",
    async (params, { rejectWithValue }) => {
        try {
            const {
                page = 1,
                per_page = 10,
                ...filters
            } = params || {};

            const business_id = await getbusinessId();

            const res = await authApi.get(
                `${siteConfig.PURCHASE_ORDER_LIST}/${business_id}`,
                {
                    params: {
                        page,
                        per_page,
                        ...filters,
                    },
                }
            );

            if (res?.status === 200 || res?.status) {
                return res?.data || {};
            }
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= GET PURCHASE ORDERS ITEMS ================= */

export const getPurchaseOrderItems = createAsyncThunk(
    "purchaseOrder/getPurchaseOrderitems",
    async (purchaseOrderId: string, { rejectWithValue }) => {
        try {
            const res = await authApi.get(
                `${siteConfig.GET_PURCHASE_ORDER_ITEM}/${purchaseOrderId}`);

            if (res?.status === 200 || res?.status) {
                return res?.data || {};
            }
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= GET PURCHASE ORDERS LIFECYCLE ================= */

export const getPurchaseOrderLifecycle = createAsyncThunk<
    any,
    string,
    { rejectValue: any }
>(
    "purchaseOrder/getPurchaseOrderLifecycle",
    async (purchaseOrderId, { rejectWithValue }) => {
        try {
            const res = await authApi.get(
                `${siteConfig.GET_PURCHASE_ORDER_LIFECYCLE}/${purchaseOrderId}`
            );

            if (res?.status === 200 || res?.status) {
                return res?.data || {};
            }
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= PURCHASE ORDERS PUBLISH ================= */

export const publishPurchaseOrder = createAsyncThunk(
    "purchaseOrder/publishPurchaseOrder",
    async (
        { payload }: { payload: any },
        { rejectWithValue }
    ) => {
        try {
            const res = await authApi.post(
                `${siteConfig.PURCHASE_ORDER_PUBLISH}`,
                payload
            );

            if (res?.status === 200 || res?.status) {
                return res?.data || {};
            }
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= PURCHASE ORDERS SAVE DRAFT ================= */

export const saveDraftPurchaseOrder = createAsyncThunk(
    "purchaseOrder/saveDraftPurchaseOrder",
    async (
        { payload }: { payload: any },
        { rejectWithValue }
    ) => {
        try {
            const res = await authApi.post(
                `${siteConfig.PURCHASE_ORDER_SAVE_DRAFT}`,
                payload
            );

            if (res?.status === 200 || res?.status) {
                return res?.data || {};
            }
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= PURCHASE ORDERS REOPEN ================= */

export const reopenPurchaseOrder = createAsyncThunk(
    "purchaseOrder/reopenPurchaseOrder",
    async (
        {purchaseOrderId, payload }: {purchaseOrderId: string ,payload: any },
        { rejectWithValue }
    ) => {
        try {
            const res = await authApi.post(
                `${siteConfig.PURCHASE_ORDER_REOPEN}/${purchaseOrderId}`,
                payload
            );

            if (res?.status === 200 || res?.status) {
                return res?.data || {};
            }
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= PURCHASE ORDERS SEND TO SELLER ================= */

export const sendToSellerPurchaseOrder = createAsyncThunk(
    "purchaseOrder/sendToSellerPurchaseOrder",
    async (
        {purchaseOrderId, payload }: {purchaseOrderId: string ,payload: any },
        { rejectWithValue }
    ) => {
        try {
            const res = await authApi.post(
                `${siteConfig.PURCHASE_ORDER_SEND_TO_SELLER}/${purchaseOrderId}`,
                payload
            );

            if (res?.status === 200 || res?.status) {
                return res?.data || {};
            }
        } catch (e: any) {
            return rejectWithValue(e?.response?.data);
        }
    }
);

/* ================= SLICE ================= */

const purchaseOrderSlice = createSlice({
    name: "purchaseOrder",
    initialState: {
        loading: false,
        purchaseOrderList: [],
        purchaseOrderItems: [],
        purchaseOrderLifecycle: [],
        purchaseOrderPagination: null,
        purchaseOrderPublished: null,
        purchaseOrderSaveDraft: null,
        purchaseOrderReopen: null,
        purchaseOrderSendToSeller: null,
    } as any,

    reducers: {
        clearPurchaseOrders: (state) => {
            state.purchaseOrderList = [];
            state.purchaseOrderPagination = null;
        },
        clearPurchaseOrderItemList: (state) => {
            state.quotationItemList = [];
        },
        clearPurchaseOrderLifecycle: (state) => {
            state.purchaseOrderLifecycle = [];
        },
    },

    extraReducers: (builder) => {
        /* ===== GET PURCHASE ORDERS ===== */

        builder.addCase(getPurchaseOrders.fulfilled, (s: any, a: any) => {
            s.purchaseOrderList = a.payload?.data || [];
            s.purchaseOrderPagination = a.payload?.pagination || null;
        });

        builder.addCase(getPurchaseOrderItems.fulfilled, (s: any, a: any) => {
            s.purchaseOrderItems = a.payload?.data || [];
        });

        /* ===== GET PURCHASE ORDER LIFECYCLE ===== */
        builder.addCase(getPurchaseOrderLifecycle.fulfilled, (s: any, a: any) => {
            s.purchaseOrderLifecycle = a.payload?.data || [];
        });
        /* ================= PUBLISH PURCHASE ORDER ================= */
        builder.addCase(publishPurchaseOrder.fulfilled, (s: any, a: any) => {
            s.purchaseOrderPublished = a.payload?.data || null;
        });
        /* ================= SAVE DRAFT PURCHASE ORDER ================= */
        builder.addCase(saveDraftPurchaseOrder.fulfilled, (s: any, a: any) => {
            s.purchaseOrderSaveDraft = a.payload?.data || null;
        });
        /* ================= REOPEN PURCHASE ORDER ================= */
        builder.addCase(reopenPurchaseOrder.fulfilled, (s: any, a: any) => {
            s.purchaseOrderReopen = a.payload?.data || null;
        });
        /* ================= SEND TO SELLER PURCHASE ORDER ================= */
        builder.addCase(sendToSellerPurchaseOrder.fulfilled, (s: any, a: any) => {
            s.purchaseOrderSendToSeller = a.payload?.data || null;
        });

        /* ===== COMMON LOADING ===== */

        builder.addMatcher(
            (a) =>
                a.type.startsWith("purchaseOrder") &&
                a.type.endsWith("/pending"),
            (s: any) => {
                s.loading = true;
            }
        );

        builder.addMatcher(
            (a) =>
                a.type.startsWith("purchaseOrder") &&
                (a.type.endsWith("/fulfilled") ||
                    a.type.endsWith("/rejected")),
            (s: any) => {
                s.loading = false;
            }
        );
    },
});

/* ================= EXPORTS ================= */

export const { clearPurchaseOrders, clearPurchaseOrderLifecycle, clearPurchaseOrderItemList } = purchaseOrderSlice.actions;

export default purchaseOrderSlice.reducer;