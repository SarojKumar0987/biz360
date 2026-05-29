import { authApi } from "@/utility/axiosConfig";
import siteConfig, { getbusinessId } from "@/utility/siteConfig";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

/* ================= PARAMS ================= */

export interface GetPreOrdersParams {
    page?: number;
    per_page?: number;
    search?: string;
    status?: string;
    purchase_order_date?: string;
    total_amount?: number;
    sort_by?: string;
    sort_dir?: "asc" | "desc";
}

/* ================= GET PREORDER LIST ================= */

export const getPreOrders = createAsyncThunk<
    any,
    GetPreOrdersParams | undefined,
    { rejectValue: any }
>(
    "preOrder/getPreOrders",

    async (params, { rejectWithValue }) => {

        try {

            const {
                page = 1,
                per_page = 10,
                ...filters
            } = params || {};

            const seller_business_id = await getbusinessId();

            const res = await authApi.get(
                `${siteConfig.PREORDER_LIST}/${seller_business_id}`,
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

            return rejectWithValue(
                e?.response?.data
            );
        }
    }
);

/* ================= PREORDERS ACCEPT ================= */

export const acceptPreOrder = createAsyncThunk(
    "preOrder/acceptPreOrder",
    async (
        { preOrderId, payload }: { preOrderId: string, payload: any },
        { rejectWithValue }
    ) => {
        try {
            const res = await authApi.post(
                `${siteConfig.PREORDER_ACCEPT}/${preOrderId}`,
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

/* ================= PREORDERS REJECT ================= */

export const rejectPreOrder = createAsyncThunk(
    "preOrder/rejectPreOrder",
    async (
        { preOrderId, payload }: { preOrderId: string, payload: any },
        { rejectWithValue }
    ) => {
        try {
            const res = await authApi.post(
                `${siteConfig.PREORDER_REJECT}/${preOrderId}`,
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

/* ================= PREORDERS CONVERT TO INVOICE ================= */

export const convertToInvoice = createAsyncThunk(
    "preOrder/convertToInvoice",
    async (
        { preOrderId, payload }: { preOrderId: string, payload: any },
        { rejectWithValue }
    ) => {
        try {
            const res = await authApi.post(
                `${siteConfig.PREORDER_CONVERT_TO_INVOICE}/${preOrderId}`,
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

const preOrderSlice = createSlice({
    name: "preOrder",

    initialState: {
        loading: false,

        preOrderList: [],
        preOrderPagination: null,
        preOrderAccept: null,
        preOrderReject: null,
        preOrderConvertToInvoice: null,
    } as any,

    reducers: {

        clearPreOrders: (state) => {

            state.preOrderList = [];
            state.preOrderPagination = null;

        },
    },

    extraReducers: (builder) => {

        /* ================= GET PREORDER LIST ================= */

        builder.addCase(
            getPreOrders.fulfilled, (s: any, a: any) => {
                s.preOrderList = a.payload?.data || [];
                s.preOrderPagination = a.payload?.pagination || null;
            }
        );

        /* ================= ACCEPT PREORDER ================= */
        builder.addCase(acceptPreOrder.fulfilled, (s: any, a: any) => {
            s.preOrderAccept = a.payload?.data || null;
        });

        /* ================= REJECT PREORDER ================= */
        builder.addCase(rejectPreOrder.fulfilled, (s: any, a: any) => {
            s.preOrderReject = a.payload?.data || null;
        });

        /* ================= CONVERT TO INVOICE ================= */
        builder.addCase(convertToInvoice.fulfilled, (s: any, a: any) => {
            s.preOrderConvertToInvoice = a.payload?.data || null;
        });

        /* ================= COMMON LOADING ================= */

        builder.addMatcher(
            (a) =>
                a.type.startsWith("preOrder") &&
                a.type.endsWith("/pending"),

            (s: any) => {
                s.loading = true;
            }
        );

        builder.addMatcher(
            (a) =>
                a.type.startsWith("preOrder") &&
                (
                    a.type.endsWith("/fulfilled") ||
                    a.type.endsWith("/rejected")
                ),

            (s: any) => {
                s.loading = false;
            }
        );
    },
});

/* ================= EXPORTS ================= */

export const {
    clearPreOrders
} = preOrderSlice.actions;

export default preOrderSlice.reducer;